<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\PostPresenter;
use App\Libraries\RevalidationNotifier;
use App\Libraries\SlugService;
use App\Models\PostModel;
use CodeIgniter\HTTP\ResponseInterface;

final class AdminPost extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $page    = max(1, (int) ($this->request->getGet('page') ?? 1));
        $perPage = min(50, max(1, (int) ($this->request->getGet('per_page') ?? 20)));

        $posts  = model(PostModel::class);
        $status = (string) ($this->request->getGet('status') ?? '');

        if (in_array($status, ['draft', 'published'], true)) {
            $posts->where('status', $status);
        }

        $q = trim((string) ($this->request->getGet('q') ?? ''));

        if ($q !== '') {
            $q       = mb_substr($q, 0, 100);
            $escaped = db_connect()->escapeLikeString($q);

            $posts->groupStart()
                ->like('title', $escaped, 'both', true)
                ->orLike('excerpt', $escaped, 'both', true)
                ->orLike('content_md', $escaped, 'both', true)
                ->groupEnd();
        }

        $rows       = $posts->orderBy('updated_at', 'DESC')->orderBy('id', 'DESC')->paginate($perPage, 'default', $page);
        $categories = $this->categoriesFor($rows);
        $media      = $this->mediaFor($rows);
        $data       = [];

        foreach ($rows as $post) {
            $data[] = PostPresenter::adminSummary(
                $post,
                $categories[$post['category_id']] ?? null,
                $media[$post['featured_media_id']] ?? null,
            );
        }

        $pager = $posts->pager;

        return $this->success($data, 'OK', [
            'page'        => (int) $pager->getCurrentPage(),
            'per_page'    => (int) $pager->getPerPage(),
            'total'       => (int) $pager->getTotal(),
            'total_pages' => (int) $pager->getPageCount(),
        ]);
    }

    public function show(string $id): ResponseInterface
    {
        $post = model(PostModel::class)->find((int) $id);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        return $this->success($this->present((int) $id));
    }

    public function create(): ResponseInterface
    {
        $input  = $this->input();
        $errors = $this->validatePayload($input);

        if ($errors !== []) {
            return $this->error('Validation failed', $errors, 422);
        }

        $data         = $this->payload($input);
        $data['slug'] = (new SlugService())->unique('posts', $data['title'], 'post');

        $id = model(PostModel::class)->insert($data);

        if ($id === false) {
            return $this->error('Unable to create the post', null, 500);
        }

        (new RevalidationNotifier())->notify(['posts', 'post:' . $data['slug']], $data['slug']);

        return $this->success($this->present((int) $id), 'Post created', null, 201);
    }

    public function update(string $id): ResponseInterface
    {
        $postId = (int) $id;
        $post   = model(PostModel::class)->find($postId);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $input  = array_merge($post, $this->input());
        $errors = $this->validatePayload($input);

        if ($errors !== []) {
            return $this->error('Validation failed', $errors, 422);
        }

        if (model(PostModel::class)->update($postId, $this->payload($input)) === false) {
            return $this->error('Unable to update the post', null, 500);
        }

        (new RevalidationNotifier())->notify(['posts', 'post:' . $post['slug']], $post['slug']);

        return $this->success($this->present($postId), 'Post updated');
    }

    public function delete(string $id): ResponseInterface
    {
        $postId = (int) $id;
        $post   = model(PostModel::class)->find($postId);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $slug = $post['slug'];
        model(PostModel::class)->delete($postId);

        (new RevalidationNotifier())->notify(['posts', 'post:' . $slug], $slug);

        return $this->success(null, 'Post deleted');
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array<string, string>
     */
    private function validatePayload(array $input): array
    {
        $errors = [];

        if (trim((string) ($input['title'] ?? '')) === '') {
            $errors['title'] = 'Title is required.';
        }

        $status = (string) ($input['status'] ?? 'draft');

        if (! in_array($status, ['draft', 'published'], true)) {
            $errors['status'] = 'Status must be draft or published.';
        }

        if (array_key_exists('category_id', $input)
            && $input['category_id'] !== null
            && $input['category_id'] !== ''
            && ! $this->exists('categories', (int) $input['category_id'])) {
            $errors['category_id'] = 'Category not found.';
        }

        if (array_key_exists('featured_media_id', $input)
            && $input['featured_media_id'] !== null
            && $input['featured_media_id'] !== ''
            && ! $this->exists('media', (int) $input['featured_media_id'])) {
            $errors['featured_media_id'] = 'Media not found.';
        }

        if (array_key_exists('published_at', $input)
            && $input['published_at'] !== null
            && $input['published_at'] !== ''
            && $this->normalizeDate($input['published_at']) === false) {
            $errors['published_at'] = 'Publish date is invalid.';
        }

        return $errors;
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array<string, mixed>
     */
    private function payload(array $input): array
    {
        $status = (string) ($input['status'] ?? 'draft');
        $content = (string) ($input['content_md'] ?? '');

        $publishedAt = array_key_exists('published_at', $input)
            ? $this->normalizeDate($input['published_at'])
            : ($input['published_at'] ?? null);

        if ($status === 'published' && $publishedAt === null) {
            $publishedAt = date('Y-m-d H:i:s');
        }

        if ($status === 'draft') {
            $publishedAt = null;
        }

        return [
            'title'             => trim((string) $input['title']),
            'excerpt'           => $this->nullableString($input['excerpt'] ?? null),
            'content_md'        => $content,
            'status'            => $status,
            'is_featured'       => ! empty($input['is_featured']) ? 1 : 0,
            'category_id'       => $this->nullableId($input['category_id'] ?? null),
            'featured_media_id' => $this->nullableId($input['featured_media_id'] ?? null),
            'reading_time_min'  => $this->readingTime($content),
            'meta_title'        => $this->nullableString($input['meta_title'] ?? null),
            'meta_description'  => $this->nullableString($input['meta_description'] ?? null),
            'canonical_url'     => $this->nullableString($input['canonical_url'] ?? null),
            'og_image_url'      => $this->nullableString($input['og_image_url'] ?? null),
            'noindex'           => ! empty($input['noindex']) ? 1 : 0,
            'published_at'      => $publishedAt,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function present(int $id): array
    {
        $post = model(PostModel::class)->find($id);

        if ($post === null) {
            return [];
        }

        return PostPresenter::adminDetail(
            $post,
            $this->categoryFor($post['category_id']),
            $this->mediaFor([$post])[$post['featured_media_id']] ?? null,
        );
    }

    private function readingTime(string $content): int
    {
        $text  = trim(strip_tags($content));
        $words = $text === '' ? 0 : count(preg_split('/\s+/', $text) ?: []);

        return max(1, (int) ceil($words / 200));
    }

    private function normalizeDate(mixed $value): string|false|null
    {
        if ($value === null || $value === '') {
            return null;
        }

        $timestamp = strtotime((string) $value);

        return $timestamp === false ? false : date('Y-m-d H:i:s', $timestamp);
    }

    private function nullableId(mixed $value): ?int
    {
        return $value === null || $value === '' ? null : (int) $value;
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    private function exists(string $table, int $id): bool
    {
        return db_connect()->table($table)->where('id', $id)->countAllResults() > 0;
    }

    /**
     * @param list<array<string, mixed>> $posts
     *
     * @return array<int, array<string, mixed>>
     */
    private function categoriesFor(array $posts): array
    {
        $ids = array_values(array_unique(array_filter(
            array_column($posts, 'category_id'),
            static fn ($id): bool => $id !== null,
        )));

        if ($ids === []) {
            return [];
        }

        $rows = db_connect()
            ->table('categories')
            ->select('id, name, slug')
            ->whereIn('id', $ids)
            ->get()
            ->getResultArray();

        return array_column($rows, null, 'id');
    }

    /**
     * @return array<string, mixed>|null
     */
    private function categoryFor(mixed $categoryId): ?array
    {
        if ($categoryId === null) {
            return null;
        }

        return db_connect()
            ->table('categories')
            ->select('id, name, slug')
            ->where('id', $categoryId)
            ->get()
            ->getRowArray();
    }

    /**
     * @param list<array<string, mixed>> $posts
     *
     * @return array<int, array<string, mixed>>
     */
    private function mediaFor(array $posts): array
    {
        $ids = array_values(array_unique(array_filter(
            array_column($posts, 'featured_media_id'),
            static fn ($id): bool => $id !== null,
        )));

        if ($ids === []) {
            return [];
        }

        $rows = db_connect()
            ->table('media')
            ->select('id, filename, original_name, mime_type, size_bytes, width, height, url_path, alt_text, created_at')
            ->whereIn('id', $ids)
            ->get()
            ->getResultArray();

        return array_column($rows, null, 'id');
    }

    /**
     * @return array<string, mixed>
     */
    private function input(): array
    {
        $input = $this->request->getJSON(true);

        return is_array($input) ? $input : [];
    }
}

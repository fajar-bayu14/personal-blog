<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\PostViewCounter;
use App\Models\PostModel;
use CodeIgniter\HTTP\ResponseInterface;

final class Post extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $page    = max(1, (int) ($this->request->getGet('page') ?? 1));
        $perPage = min(50, max(1, (int) ($this->request->getGet('per_page') ?? 10)));

        $posts = model(PostModel::class);
        $posts->published();

        $categorySlug = trim((string) ($this->request->getGet('category') ?? ''));

        if ($categorySlug !== '') {
            $category = db_connect()
                ->table('categories')
                ->select('id')
                ->where('slug', $categorySlug)
                ->get()
                ->getRowArray();

            if ($category === null) {
                return $this->success([], 'OK', [
                    'page'        => $page,
                    'per_page'    => $perPage,
                    'total'       => 0,
                    'total_pages' => 0,
                ]);
            }

            $posts->where('category_id', (int) $category['id']);
        }

        if ((string) ($this->request->getGet('featured') ?? '') === '1') {
            $posts->where('is_featured', 1);
        }

        $rows       = $posts->orderBy('published_at', 'DESC')->orderBy('id', 'DESC')->paginate($perPage, 'default', $page);
        $categories = $this->categoriesFor($rows);
        $media      = $this->mediaFor($rows);
        $data       = [];

        foreach ($rows as $post) {
            $data[] = $this->summary(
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

    public function show(string $slug): ResponseInterface
    {
        $post = model(PostModel::class)->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        return $this->success($this->detail(
            $post,
            $this->categoryFor($post['category_id']),
            $this->mediaFor([$post])[$post['featured_media_id']] ?? null,
        ));
    }

    public function view(string $slug): ResponseInterface
    {
        $posts = model(PostModel::class);
        $post  = $posts->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $result = (new PostViewCounter($posts, service('cache')))->record($post, $this->request->getIPAddress());

        return $this->success($result, $result['counted'] ? 'View counted' : 'View already counted');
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
     * @param array<string, mixed>      $post
     * @param array<string, mixed>|null $category
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>
     */
    private function summary(array $post, ?array $category, ?array $media): array
    {
        return [
            'id'               => (int) $post['id'],
            'title'            => $post['title'],
            'slug'             => $post['slug'],
            'excerpt'          => $post['excerpt'],
            'is_featured'      => (bool) $post['is_featured'],
            'reading_time_min' => (int) $post['reading_time_min'],
            'views_count'      => (int) $post['views_count'],
            'published_at'     => $post['published_at'],
            'created_at'       => $post['created_at'],
            'updated_at'       => $post['updated_at'],
            'category'         => $category === null ? null : [
                'id'   => (int) $category['id'],
                'name' => $category['name'],
                'slug' => $category['slug'],
            ],
            'featured_media' => $media === null ? null : [
                'id'            => (int) $media['id'],
                'filename'      => $media['filename'],
                'original_name' => $media['original_name'],
                'mime_type'     => $media['mime_type'],
                'size_bytes'    => (int) $media['size_bytes'],
                'width'         => (int) $media['width'],
                'height'        => (int) $media['height'],
                'url_path'      => $media['url_path'],
                'alt_text'      => $media['alt_text'],
                'created_at'    => $media['created_at'],
            ],
        ];
    }

    /**
     * @param array<string, mixed>      $post
     * @param array<string, mixed>|null $category
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>
     */
    private function detail(array $post, ?array $category, ?array $media): array
    {
        return array_merge($this->summary($post, $category, $media), [
            'content_md'       => $post['content_md'],
            'meta_title'       => $post['meta_title'],
            'meta_description' => $post['meta_description'],
            'canonical_url'    => $post['canonical_url'],
            'og_image_url'     => $post['og_image_url'],
            'noindex'          => (bool) $post['noindex'],
        ]);
    }
}

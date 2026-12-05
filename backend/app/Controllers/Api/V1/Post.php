<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\PostPresenter;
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
                return $this->cachedSuccess([], 'OK', [
                    'page'        => $page,
                    'per_page'    => $perPage,
                    'total'       => 0,
                    'total_pages' => 0,
                ], 60);
            }

            $posts->where('category_id', (int) $category['id']);
        }

        if ((string) ($this->request->getGet('featured') ?? '') === '1') {
            $posts->where('is_featured', 1);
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

        $rows       = $posts->orderBy('published_at', 'DESC')->orderBy('id', 'DESC')->paginate($perPage, 'default', $page);
        $categories = $this->categoriesFor($rows);
        $media      = $this->mediaFor($rows);
        $data       = [];

        foreach ($rows as $post) {
            $data[] = PostPresenter::summary(
                $post,
                $categories[$post['category_id']] ?? null,
                $media[$post['featured_media_id']] ?? null,
            );
        }

        $pager = $posts->pager;

        return $this->cachedSuccess($data, 'OK', [
            'page'        => (int) $pager->getCurrentPage(),
            'per_page'    => (int) $pager->getPerPage(),
            'total'       => (int) $pager->getTotal(),
            'total_pages' => (int) $pager->getPageCount(),
        ], 60);
    }

    public function show(string $slug): ResponseInterface
    {
        $post = model(PostModel::class)->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        return $this->cachedSuccess(PostPresenter::detail(
            $post,
            $this->categoryFor($post['category_id']),
            $this->mediaFor([$post])[$post['featured_media_id']] ?? null,
        ), 'OK', null, 60);
    }

    public function related(string $slug): ResponseInterface
    {
        $posts = model(PostModel::class);
        $post  = $posts->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $query = model(PostModel::class)->published()->where('id !=', $post['id']);

        if ($post['category_id'] !== null) {
            $query->where('category_id', $post['category_id']);
        }

        $rows = $query->orderBy('published_at', 'DESC')->orderBy('id', 'DESC')->limit(3)->findAll();

        if ($rows === [] && $post['category_id'] !== null) {
            $rows = model(PostModel::class)
                ->published()
                ->where('id !=', $post['id'])
                ->orderBy('published_at', 'DESC')
                ->orderBy('id', 'DESC')
                ->limit(3)
                ->findAll();
        }

        $categories = $this->categoriesFor($rows);
        $media      = $this->mediaFor($rows);
        $data       = [];

        foreach ($rows as $row) {
            $data[] = PostPresenter::summary(
                $row,
                $categories[$row['category_id']] ?? null,
                $media[$row['featured_media_id']] ?? null,
            );
        }

        return $this->cachedSuccess($data, 'OK', null, 60);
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

}

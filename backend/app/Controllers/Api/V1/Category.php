<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use CodeIgniter\HTTP\ResponseInterface;

final class Category extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $db         = db_connect();
        $categories = $db->table('categories')
            ->select('id, name, slug, description')
            ->orderBy('name', 'ASC')
            ->get()
            ->getResultArray();

        $counts = $db->table('posts')
            ->select('category_id, COUNT(*) AS posts_count', false)
            ->where('status', 'published')
            ->where('category_id IS NOT NULL', null, false)
            ->groupBy('category_id')
            ->get()
            ->getResultArray();

        $countMap = [];

        foreach ($counts as $count) {
            $countMap[(int) $count['category_id']] = (int) $count['posts_count'];
        }

        $data = [];

        foreach ($categories as $category) {
            $data[] = [
                'id'          => (int) $category['id'],
                'name'        => $category['name'],
                'slug'        => $category['slug'],
                'description' => $category['description'],
                'posts_count' => $countMap[(int) $category['id']] ?? 0,
            ];
        }

        return $this->cachedSuccess($data, 'OK', null, 300);
    }
}

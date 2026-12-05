<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use CodeIgniter\HTTP\ResponseInterface;

final class Tag extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $db   = db_connect();
        $tags = $db->table('tags')->select('id, name, slug')->orderBy('name', 'ASC')->get()->getResultArray();

        $counts = $db->query(
            'SELECT pt.tag_id, COUNT(*) AS posts_count FROM ' . $db->prefixTable('post_tags') . ' pt '
            . 'JOIN ' . $db->prefixTable('posts') . ' p ON p.id = pt.post_id '
            . 'WHERE p.status = ? GROUP BY pt.tag_id',
            ['published'],
        )->getResultArray();

        $countMap = [];

        foreach ($counts as $count) {
            $countMap[(int) $count['tag_id']] = (int) $count['posts_count'];
        }

        $data = [];

        foreach ($tags as $tag) {
            $data[] = [
                'id'          => (int) $tag['id'],
                'name'        => $tag['name'],
                'slug'        => $tag['slug'],
                'posts_count' => $countMap[(int) $tag['id']] ?? 0,
            ];
        }

        return $this->cachedSuccess($data, 'OK', null, 300);
    }
}

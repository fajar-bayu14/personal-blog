<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use CodeIgniter\HTTP\ResponseInterface;

final class AdminStats extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $db = db_connect();

        $total      = $db->table('posts')->countAllResults();
        $published  = $db->table('posts')->where('status', 'published')->countAllResults();
        $draft      = $db->table('posts')->where('status', 'draft')->countAllResults();
        $viewsRow   = $db->table('posts')->select('COALESCE(SUM(views_count), 0) AS total', false)->get()->getRowArray();
        $categories = $db->table('categories')->countAllResults();
        $media      = $db->table('media')->countAllResults();

        $recent = $db->table('posts')
            ->select('id, title, slug, status, views_count, updated_at')
            ->orderBy('updated_at', 'DESC')
            ->orderBy('id', 'DESC')
            ->limit(5)
            ->get()
            ->getResultArray();

        return $this->success([
            'total_posts'       => $total,
            'published_posts'   => $published,
            'draft_posts'       => $draft,
            'scheduled_posts'   => 0,
            'total_views'       => (int) ($viewsRow['total'] ?? 0),
            'total_categories'  => $categories,
            'total_tags'        => 0,
            'total_media'       => $media,
            'recent_posts'      => $recent,
        ]);
    }
}

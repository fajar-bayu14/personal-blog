<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use CodeIgniter\HTTP\ResponseInterface;

final class Sitemap extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $rows = db_connect()->table('posts')
            ->select('slug, title, excerpt, published_at, updated_at')
            ->where('status', 'published')
            ->orderBy('updated_at', 'DESC')
            ->get()
            ->getResultArray();

        return $this->cachedSuccess($rows, 'OK', null, 300);
    }
}

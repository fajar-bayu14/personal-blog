<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\MediaStorage;
use CodeIgniter\HTTP\ResponseInterface;

final class Media extends BaseApiController
{
    public function file(string $filename): ResponseInterface
    {
        $storage = new MediaStorage();
        $path    = $storage->resolve($filename);

        if ($path === null) {
            return $this->error('Media not found', null, 404);
        }

        $info = @getimagesize($path);

        if ($info === false || $info[2] !== IMAGETYPE_WEBP) {
            return $this->error('Media not found', null, 404);
        }

        $bytes = @file_get_contents($path);

        if ($bytes === false) {
            return $this->error('Media not found', null, 404);
        }

        return $this->response
            ->setStatusCode(200)
            ->setHeader('Content-Type', 'image/webp')
            ->setHeader('Content-Length', (string) strlen($bytes))
            ->setHeader('Cache-Control', 'public, max-age=31536000, immutable')
            ->setHeader('X-Content-Type-Options', 'nosniff')
            ->setHeader('Content-Disposition', 'inline; filename="' . $filename . '"')
            ->setBody($bytes);
    }
}

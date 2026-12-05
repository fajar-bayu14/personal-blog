<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\MediaStorage;
use CodeIgniter\HTTP\ResponseInterface;
use InvalidArgumentException;
use Throwable;

final class AdminMedia extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $page    = max(1, (int) ($this->request->getGet('page') ?? 1));
        $perPage = min(50, max(1, (int) ($this->request->getGet('per_page') ?? 20)));

        $db    = db_connect();
        $total = $db->table('media')->countAllResults();
        $rows  = $db->table('media')
            ->orderBy('id', 'DESC')
            ->limit($perPage, ($page - 1) * $perPage)
            ->get()
            ->getResultArray();

        return $this->success(array_map($this->present(...), $rows), 'OK', [
            'page'        => $page,
            'per_page'    => $perPage,
            'total'       => $total,
            'total_pages' => (int) ceil($total / $perPage),
        ]);
    }

    public function upload(): ResponseInterface
    {
        $claims = service('auth')->claims();
        $userId = (string) ($claims['sub'] ?? '');
        $key    = 'media_upload_' . sha1($userId . '|' . $this->request->getIPAddress());

        if (! service('throttler')->check($key, 20, 60)) {
            return $this->error('Too many upload attempts. Try again later.', null, 429);
        }

        $file = $this->request->getFile('file');

        if ($file === null) {
            return $this->error('An image file is required.', null, 422);
        }

        try {
            $media = (new MediaStorage())->store($file, (string) ($this->request->getPost('alt_text') ?? ''));
        } catch (InvalidArgumentException $e) {
            return $this->error($e->getMessage(), null, 422);
        } catch (Throwable $e) {
            log_message('error', 'Media upload failed: {message}', ['message' => $e->getMessage()]);

            return $this->error('Unable to store the media file.', null, 500);
        }

        return $this->success($this->present($media), 'Media uploaded', null, 201);
    }

    public function delete(string $id): ResponseInterface
    {
        $mediaId = (int) $id;
        $row     = db_connect()->table('media')->where('id', $mediaId)->get()->getRowArray();

        if ($row === null) {
            return $this->error('Media not found', null, 404);
        }

        try {
            (new MediaStorage())->delete($row);
        } catch (Throwable $e) {
            log_message('error', 'Media delete failed: {message}', ['message' => $e->getMessage()]);

            return $this->error('Unable to delete the media file.', null, 500);
        }

        return $this->success(null, 'Media deleted');
    }

    /**
     * @param array<string, mixed> $row
     *
     * @return array<string, mixed>
     */
    private function present(array $row): array
    {
        return [
            'id'            => (int) $row['id'],
            'filename'      => $row['filename'],
            'original_name' => $row['original_name'],
            'mime_type'     => $row['mime_type'],
            'size_bytes'    => (int) $row['size_bytes'],
            'width'         => (int) $row['width'],
            'height'        => (int) $row['height'],
            'url_path'      => $row['url_path'],
            'alt_text'      => $row['alt_text'],
            'created_at'    => $row['created_at'],
        ];
    }
}

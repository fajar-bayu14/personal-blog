<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\FeedbackIdentity;
use App\Models\PostModel;
use CodeIgniter\HTTP\ResponseInterface;
use Throwable;

final class Like extends BaseApiController
{
    public function create(string $slug): ResponseInterface
    {
        $post = model(PostModel::class)->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $throttler = service('throttler');
        $key       = 'like_' . sha1($this->request->getIPAddress());

        if (! $throttler->check($key, 20, 60)) {
            return $this->error('Too many likes. Try again later.', null, 429);
        }

        $identity = new FeedbackIdentity();
        $visitor  = $identity->visitorHash(
            $this->request->getIPAddress(),
            $this->request->getHeaderLine('User-Agent'),
        );

        $db = db_connect();

        try {
            $db->transBegin();

            $db->query(
                'INSERT OR IGNORE INTO ' . $db->prefixTable('post_likes') . ' (post_id, visitor_hash, created_at) VALUES (?, ?, ?)',
                [(int) $post['id'], $visitor, date('Y-m-d H:i:s')],
            );

            $counted = $db->affectedRows() > 0;

            if ($counted) {
                $db->query(
                    'UPDATE ' . $db->prefixTable('posts') . ' SET likes_count = likes_count + 1 WHERE id = ?',
                    [(int) $post['id']],
                );
            }

            $row = $db->table('posts')
                ->select('likes_count')
                ->where('id', (int) $post['id'])
                ->get()
                ->getRowArray();

            $db->transCommit();

            return $this->success([
                'counted'    => $counted,
                'likes_count' => (int) ($row['likes_count'] ?? 0),
            ]);
        } catch (Throwable $e) {
            $db->transRollback();
            log_message('error', 'Like failed: {message}', ['message' => $e->getMessage()]);

            return $this->error('Unable to record the like', null, 500);
        }
    }
}

<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\CommentService;
use App\Libraries\FeedbackIdentity;
use App\Models\PostModel;
use CodeIgniter\HTTP\ResponseInterface;

final class Comment extends BaseApiController
{
    public function index(string $slug): ResponseInterface
    {
        $post = model(PostModel::class)->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $page    = max(1, (int) ($this->request->getGet('page') ?? 1));
        $perPage = min(50, max(1, (int) ($this->request->getGet('per_page') ?? 20)));
        $result  = (new CommentService())->approvedForPost((int) $post['id'], $page, $perPage);

        return $this->success($result['rows'], 'OK', [
            'page'        => $page,
            'per_page'    => $perPage,
            'total'       => $result['total'],
            'total_pages' => (int) ceil($result['total'] / $perPage),
        ]);
    }

    public function create(string $slug): ResponseInterface
    {
        $post = model(PostModel::class)->findPublishedBySlug($slug);

        if ($post === null) {
            return $this->error('Post not found', null, 404);
        }

        $input = $this->input();

        if (trim((string) ($input['website'] ?? '')) !== '') {
            return $this->success(null, 'Comment received. It will appear after moderation.', null, 201);
        }

        $ip = $this->request->getIPAddress();
        $key = 'comment_' . sha1($ip);

        if (! service('throttler')->check($key, 3, 600)) {
            return $this->error('Too many comment attempts. Try again later.', null, 429);
        }

        $service = new CommentService();
        $errors  = $service->validate($input);

        if ($errors !== []) {
            return $this->error('Validation failed', $errors, 422);
        }

        $identity = new FeedbackIdentity();
        $ipHash   = $identity->ipHash($ip);

        if ($service->isDuplicate((int) $post['id'], $ipHash, (string) $input['content'])) {
            return $this->error('Duplicate comment detected.', null, 422);
        }

        $service->create(
            (int) $post['id'],
            $input,
            $ipHash,
            $identity->userAgentHash($this->request->getHeaderLine('User-Agent')),
        );

        return $this->success(null, 'Comment received. It will appear after moderation.', null, 201);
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

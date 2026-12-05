<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\CommentService;
use CodeIgniter\HTTP\ResponseInterface;

final class AdminComment extends BaseApiController
{
    public function index(): ResponseInterface
    {
        $page    = max(1, (int) ($this->request->getGet('page') ?? 1));
        $perPage = min(50, max(1, (int) ($this->request->getGet('per_page') ?? 20)));
        $status  = (string) ($this->request->getGet('status') ?? '');
        $db      = db_connect();

        $builder = $db->table('comments');

        if (in_array($status, ['pending', 'approved', 'spam'], true)) {
            $builder->where('status', $status);
        }

        $total = (clone $builder)->countAllResults();
        $rows  = $builder->orderBy('created_at', 'DESC')->orderBy('id', 'DESC')
            ->limit($perPage, ($page - 1) * $perPage)
            ->get()
            ->getResultArray();

        $postIds = array_values(array_unique(array_column($rows, 'post_id')));
        $posts   = [];

        if ($postIds !== []) {
            $postRows = $db->table('posts')->select('id, title, slug')->whereIn('id', $postIds)->get()->getResultArray();
            $posts    = array_column($postRows, null, 'id');
        }

        $data = [];

        foreach ($rows as $row) {
            $post   = $posts[$row['post_id']] ?? null;
            $data[] = [
                'id'           => (int) $row['id'],
                'post_id'      => (int) $row['post_id'],
                'author_name'  => $row['author_name'],
                'author_email' => $row['author_email'],
                'content'      => $row['content'],
                'status'       => $row['status'],
                'created_at'   => $row['created_at'],
                'approved_at'  => $row['approved_at'],
                'post'         => $post === null ? null : [
                    'id'    => (int) $post['id'],
                    'title' => $post['title'],
                    'slug'  => $post['slug'],
                ],
            ];
        }

        return $this->success($data, 'OK', [
            'page'        => $page,
            'per_page'    => $perPage,
            'total'       => $total,
            'total_pages' => (int) ceil($total / $perPage),
        ]);
    }

    public function approve(string $id): ResponseInterface
    {
        $comment = (new CommentService())->approve((int) $id);

        return $comment === null
            ? $this->error('Comment not found', null, 404)
            : $this->success(null, 'Comment approved');
    }

    public function spam(string $id): ResponseInterface
    {
        $comment = (new CommentService())->spam((int) $id);

        return $comment === null
            ? $this->error('Comment not found', null, 404)
            : $this->success(null, 'Comment marked as spam');
    }

    public function delete(string $id): ResponseInterface
    {
        return (new CommentService())->delete((int) $id)
            ? $this->success(null, 'Comment deleted')
            : $this->error('Comment not found', null, 404);
    }
}

<?php

declare(strict_types=1);

namespace App\Libraries;

use CodeIgniter\Database\BaseConnection;
use Throwable;

final class CommentService
{
    private ?BaseConnection $db;

    public function __construct(?BaseConnection $db = null)
    {
        $this->db = $db;
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array<string, string>
     */
    public function validate(array $input): array
    {
        $errors = [];
        $name   = trim((string) ($input['author_name'] ?? ''));
        $email  = trim((string) ($input['author_email'] ?? ''));
        $body   = trim((string) ($input['content'] ?? ''));

        if (mb_strlen($name) < 2 || mb_strlen($name) > 80) {
            $errors['author_name'] = 'Name must be between 2 and 80 characters.';
        }

        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            $errors['author_email'] = 'Email is invalid.';
        }

        if (mb_strlen($body) < 3 || mb_strlen($body) > 2000) {
            $errors['content'] = 'Comment must be between 3 and 2000 characters.';
        }

        if (preg_match_all('#https?://#i', $body) > 2) {
            $errors['content'] = 'Comments may contain at most two links.';
        }

        return $errors;
    }

    public function isDuplicate(int $postId, string $ipHash, string $content): bool
    {
        return $this->db()->table('comments')
            ->where('post_id', $postId)
            ->where('ip_hash', $ipHash)
            ->where('content', trim($content))
            ->where('created_at >=', date('Y-m-d H:i:s', time() - 600))
            ->countAllResults() > 0;
    }

    /**
     * @param array<string, mixed> $input
     */
    public function create(int $postId, array $input, string $ipHash, string $userAgentHash): int
    {
        $now = date('Y-m-d H:i:s');

        $this->db()->table('comments')->insert([
            'post_id'         => $postId,
            'author_name'     => trim((string) $input['author_name']),
            'author_email'    => trim((string) ($input['author_email'] ?? '')) ?: null,
            'content'         => trim((string) $input['content']),
            'status'          => 'pending',
            'ip_hash'         => $ipHash,
            'user_agent_hash' => $userAgentHash,
            'created_at'      => $now,
            'updated_at'      => $now,
        ]);

        return (int) $this->db()->insertID();
    }

    /**
     * @return array{rows: list<array<string, mixed>>, total: int}
     */
    public function approvedForPost(int $postId, int $page, int $perPage): array
    {
        $total = $this->db()->table('comments')
            ->where('post_id', $postId)
            ->where('status', 'approved')
            ->countAllResults();

        $rows = $this->db()->table('comments')
            ->select('id, author_name, content, created_at')
            ->where('post_id', $postId)
            ->where('status', 'approved')
            ->orderBy('created_at', 'ASC')
            ->orderBy('id', 'ASC')
            ->limit($perPage, ($page - 1) * $perPage)
            ->get()
            ->getResultArray();

        return ['rows' => $rows, 'total' => $total];
    }

    /**
     * @return array<string, mixed>|null
     */
    public function find(int $id): ?array
    {
        return $this->db()->table('comments')->where('id', $id)->get()->getRowArray();
    }

    /**
     * @return array<string, mixed>|null
     */
    public function approve(int $id): ?array
    {
        return $this->transition($id, 'approved');
    }

    /**
     * @return array<string, mixed>|null
     */
    public function spam(int $id): ?array
    {
        return $this->transition($id, 'spam');
    }

    public function delete(int $id): bool
    {
        $this->db()->transBegin();

        try {
            $comment = $this->find($id);

            if ($comment === null) {
                $this->db()->transRollback();

                return false;
            }

            if ($comment['status'] === 'approved') {
                $this->decrement($comment['post_id']);
            }

            $this->db()->table('comments')->where('id', $id)->delete();
            $this->db()->transCommit();

            return true;
        } catch (Throwable $e) {
            $this->db()->transRollback();

            throw $e;
        }
    }

    /**
     * @return array<string, mixed>|null
     */
    private function transition(int $id, string $status): ?array
    {
        $this->db()->transBegin();

        try {
            $comment = $this->find($id);

            if ($comment === null) {
                $this->db()->transRollback();

                return null;
            }

            if ($status === 'approved' && $comment['status'] !== 'approved') {
                $this->db()->query(
                    'UPDATE ' . $this->db()->prefixTable('posts') . ' SET comments_count = comments_count + 1 WHERE id = ?',
                    [$comment['post_id']],
                );
            }

            if ($status === 'spam' && $comment['status'] === 'approved') {
                $this->decrement($comment['post_id']);
            }

            $this->db()->table('comments')->where('id', $id)->update([
                'status'      => $status,
                'approved_at' => $status === 'approved' ? date('Y-m-d H:i:s') : null,
                'updated_at'  => date('Y-m-d H:i:s'),
            ]);

            $this->db()->transCommit();

            return $this->find($id);
        } catch (Throwable $e) {
            $this->db()->transRollback();

            throw $e;
        }
    }

    private function decrement(int $postId): void
    {
        $this->db()->query(
            'UPDATE ' . $this->db()->prefixTable('posts') . ' SET comments_count = MAX(comments_count - 1, 0) WHERE id = ?',
            [$postId],
        );
    }

    private function db(): BaseConnection
    {
        return $this->db ??= db_connect();
    }
}

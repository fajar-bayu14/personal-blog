<?php

declare(strict_types=1);

namespace App\Libraries;

use App\Models\PostModel;
use CodeIgniter\Cache\CacheInterface;

final class PostViewCounter
{
    private const TTL_SECONDS = 1800;

    public function __construct(
        private readonly PostModel $posts,
        private readonly CacheInterface $cache,
    ) {
    }

    /**
     * @param array<string, mixed> $post
     *
     * @return array{counted: bool, views_count: int}
     */
    public function record(array $post, string $ipAddress): array
    {
        $postId = (int) $post['id'];
        $key    = 'post_view_' . $postId . '_' . sha1($ipAddress);

        if ($this->cache->get($key) !== null) {
            return ['counted' => false, 'views_count' => $this->views($postId)];
        }

        $this->posts->incrementViews($postId);
        $this->cache->save($key, true, self::TTL_SECONDS);

        return ['counted' => true, 'views_count' => $this->views($postId)];
    }

    private function views(int $postId): int
    {
        $row = $this->posts->select('views_count')->find($postId);

        return (int) ($row['views_count'] ?? 0);
    }
}

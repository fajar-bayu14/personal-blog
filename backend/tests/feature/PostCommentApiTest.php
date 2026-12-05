<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PostCommentApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    protected function setUp(): void
    {
        parent::setUp();

        $this->resetServices();

        $_ENV['FEEDBACK_SECRET'] = str_repeat('f', 40);

        service('cache')->clean();
    }

    public function testValidCommentIsPendingAndHidden(): void
    {
        $postId = $this->insertPost();

        $result = $this->json()->post('api/v1/posts/live/comments', [
            'author_name'  => 'Reader',
            'author_email' => 'reader@example.com',
            'content'      => 'Great article!',
            'website'      => '',
        ]);

        $result->assertStatus(201);
        $this->assertStringContainsString('moderation', json_decode($result->getJSON(), true)['message']);

        $comment = $this->db->table('comments')->where('post_id', $postId)->get()->getRowArray();
        $this->assertSame('pending', $comment['status']);
        $this->assertNotSame('reader@example.com', $comment['ip_hash']);
        $this->assertSame(64, strlen($comment['ip_hash']));

        $list = json_decode($this->get('api/v1/posts/live/comments')->getJSON(), true);
        $this->assertSame([], $list['data']);

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();
        $this->assertSame(0, (int) $post['comments_count']);
    }

    public function testInvalidFieldsAreRejected(): void
    {
        $this->insertPost();

        $this->json()->post('api/v1/posts/live/comments', [
            'author_name' => 'A',
            'content'     => 'x',
        ])->assertStatus(422);
    }

    public function testHoneypotIsSilentlyDiscarded(): void
    {
        $postId = $this->insertPost();

        $result = $this->json()->post('api/v1/posts/live/comments', [
            'author_name' => 'Bot',
            'content'     => 'Buy now',
            'website'     => 'https://spam.example',
        ]);

        $result->assertStatus(201);
        $this->assertSame(0, $this->db->table('comments')->where('post_id', $postId)->countAllResults());
    }

    public function testTooManyLinksAreRejected(): void
    {
        $this->insertPost();

        $this->json()->post('api/v1/posts/live/comments', [
            'author_name' => 'Reader',
            'content'     => 'https://a.test https://b.test https://c.test',
        ])->assertStatus(422);
    }

    public function testDuplicateContentIsRejected(): void
    {
        $this->insertPost();
        $payload = [
            'author_name' => 'Reader',
            'content'     => 'Unique enough comment.',
        ];

        $this->json()->post('api/v1/posts/live/comments', $payload)->assertStatus(201);
        $this->json()->post('api/v1/posts/live/comments', $payload)->assertStatus(422);
    }

    public function testCommentRateLimitReturns429(): void
    {
        $this->insertPost();

        for ($i = 0; $i < 3; $i++) {
            $this->json()->post('api/v1/posts/live/comments', [
                'author_name' => 'Reader',
                'content'     => 'Comment number ' . $i,
            ])->assertStatus(201);
        }

        $this->json()->post('api/v1/posts/live/comments', [
            'author_name' => 'Reader',
            'content'     => 'Fourth comment',
        ])->assertStatus(429);
    }

    public function testPublicListReturnsApprovedOnly(): void
    {
        $postId = $this->insertPost();
        $this->insertComment($postId, 'approved', 'Approved one', '2026-12-01 10:00:00');
        $this->insertComment($postId, 'pending', 'Pending one', '2026-12-01 11:00:00');
        $this->insertComment($postId, 'spam', 'Spam one', '2026-12-01 12:00:00');

        $this->db->table('posts')->where('id', $postId)->update(['comments_count' => 1]);

        $body = json_decode($this->get('api/v1/posts/live/comments')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('Approved one', $body['data'][0]['content']);
        $this->assertArrayNotHasKey('author_email', $body['data'][0]);
        $this->assertArrayNotHasKey('ip_hash', $body['data'][0]);
        $this->assertSame(1, $body['meta']['total']);

        $post = json_decode($this->get('api/v1/posts/live')->getJSON(), true);
        $this->assertSame(1, $post['data']['comments_count']);
    }

    public function testUnknownPostReturns404(): void
    {
        $this->json()->post('api/v1/posts/missing/comments', [
            'author_name' => 'Reader',
            'content'     => 'Hello',
        ])->assertStatus(404);

        $this->get('api/v1/posts/missing/comments')->assertStatus(404);
    }

    private function json()
    {
        return $this->withBodyFormat('json');
    }

    private function insertPost(): int
    {
        $this->db->table('posts')->insert([
            'title'        => 'Live',
            'slug'         => 'live',
            'status'       => 'published',
            'published_at' => date('Y-m-d H:i:s'),
        ]);

        return (int) $this->db->insertID();
    }

    private function insertComment(int $postId, string $status, string $content, string $createdAt): void
    {
        $this->db->table('comments')->insert([
            'post_id'         => $postId,
            'author_name'     => 'Reader',
            'author_email'    => 'reader@example.com',
            'content'         => $content,
            'status'          => $status,
            'ip_hash'         => hash('sha256', $content),
            'user_agent_hash' => 'ua',
            'created_at'      => $createdAt,
            'updated_at'      => $createdAt,
        ]);
    }
}

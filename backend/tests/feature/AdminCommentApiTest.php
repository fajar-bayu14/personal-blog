<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AdminCommentApiTest extends CIUnitTestCase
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

        $_ENV['JWT_SECRET']      = str_repeat('a', 40);
        $_ENV['JWT_ISSUER']      = 'test-issuer';
        $_ENV['JWT_AUDIENCE']    = 'test-audience';
        $_ENV['JWT_ACCESS_TTL']  = '900';
        $_ENV['JWT_REFRESH_TTL'] = '604800';
    }

    public function testAdminListRequiresAuthAndFilters(): void
    {
        $this->get('api/v1/admin/comments')->assertStatus(401);

        $postId = $this->insertPost();
        $this->insertComment($postId, 'pending', 'Pending');
        $this->insertComment($postId, 'approved', 'Approved');

        $body = json_decode($this->auth()->get('api/v1/admin/comments?status=pending')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('Pending', $body['data'][0]['content']);
        $this->assertSame('Live', $body['data'][0]['post']['title']);
    }

    public function testApproveIncrementsCountOnce(): void
    {
        $postId  = $this->insertPost();
        $comment = $this->insertComment($postId, 'pending', 'Pending');

        $this->auth()->put('api/v1/admin/comments/' . $comment . '/approve')->assertStatus(200);
        $this->assertSame(1, (int) $this->post($postId)['comments_count']);

        $this->auth()->put('api/v1/admin/comments/' . $comment . '/approve')->assertStatus(200);
        $this->assertSame(1, (int) $this->post($postId)['comments_count']);
    }

    public function testSpamApprovedCommentDecrementsCount(): void
    {
        $postId  = $this->insertPost();
        $comment = $this->insertComment($postId, 'approved', 'Approved');
        $this->db->table('posts')->where('id', $postId)->update(['comments_count' => 1]);

        $this->auth()->put('api/v1/admin/comments/' . $comment . '/spam')->assertStatus(200);

        $this->assertSame(0, (int) $this->post($postId)['comments_count']);
        $this->assertSame('spam', $this->db->table('comments')->where('id', $comment)->get()->getRowArray()['status']);
    }

    public function testDeleteApprovedCommentDecrementsCount(): void
    {
        $postId  = $this->insertPost();
        $comment = $this->insertComment($postId, 'approved', 'Approved');
        $this->db->table('posts')->where('id', $postId)->update(['comments_count' => 1]);

        $this->auth()->delete('api/v1/admin/comments/' . $comment)->assertStatus(200);

        $this->assertSame(0, (int) $this->post($postId)['comments_count']);
        $this->assertSame(0, $this->db->table('comments')->countAllResults());
        $this->auth()->delete('api/v1/admin/comments/' . $comment)->assertStatus(404);
    }

    public function testMissingCommentReturns404(): void
    {
        $this->auth()->put('api/v1/admin/comments/999/approve')->assertStatus(404);
        $this->auth()->put('api/v1/admin/comments/999/spam')->assertStatus(404);
    }

    private function auth()
    {
        return $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token(),
        ]);
    }

    private function token(): string
    {
        return (new JwtService(str_repeat('a', 40), 'test-issuer', 'test-audience', 900))
            ->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);
    }

    private function insertPost(): int
    {
        $this->db->table('posts')->insert([
            'title'  => 'Live',
            'slug'   => 'live',
            'status' => 'published',
        ]);

        return (int) $this->db->insertID();
    }

    private function insertComment(int $postId, string $status, string $content): int
    {
        $this->db->table('comments')->insert([
            'post_id'         => $postId,
            'author_name'     => 'Reader',
            'content'         => $content,
            'status'          => $status,
            'ip_hash'         => hash('sha256', $content),
            'user_agent_hash' => 'ua',
            'created_at'      => date('Y-m-d H:i:s'),
            'updated_at'      => date('Y-m-d H:i:s'),
        ]);

        return (int) $this->db->insertID();
    }

    /**
     * @return array<string, mixed>
     */
    private function post(int $postId): array
    {
        return $this->db->table('posts')->where('id', $postId)->get()->getRowArray();
    }
}

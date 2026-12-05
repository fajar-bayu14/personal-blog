<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PostLikeApiTest extends CIUnitTestCase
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

    public function testFirstLikeIncrementsAndDuplicateDoesNot(): void
    {
        $this->insertPost('live', 'published');

        $first  = json_decode($this->post('api/v1/posts/live/like')->getJSON(), true);
        $second = json_decode($this->post('api/v1/posts/live/like')->getJSON(), true);

        $this->assertTrue($first['data']['counted']);
        $this->assertSame(1, $first['data']['likes_count']);
        $this->assertFalse($second['data']['counted']);
        $this->assertSame(1, $second['data']['likes_count']);
    }

    public function testDraftAndMissingPostsReturn404(): void
    {
        $this->insertPost('draft-post', 'draft');

        $this->post('api/v1/posts/draft-post/like')->assertStatus(404);
        $this->post('api/v1/posts/missing/like')->assertStatus(404);
    }

    public function testPostResponsesExposeLikeCounters(): void
    {
        $this->insertPost('live', 'published', ['likes_count' => 7, 'comments_count' => 3]);

        $list   = json_decode($this->get('api/v1/posts')->getJSON(), true);
        $detail = json_decode($this->get('api/v1/posts/live')->getJSON(), true);

        $this->assertSame(7, $list['data'][0]['likes_count']);
        $this->assertSame(3, $list['data'][0]['comments_count']);
        $this->assertSame(7, $detail['data']['likes_count']);
    }

    public function testLikeRateLimitReturns429(): void
    {
        $this->insertPost('live', 'published');

        $sawSuccess = false;
        $lastStatus = 0;

        for ($i = 0; $i < 21; $i++) {
            $lastStatus = $this->post('api/v1/posts/live/like')->response()->getStatusCode();

            if ($lastStatus === 200) {
                $sawSuccess = true;
            }
        }

        $this->assertTrue($sawSuccess);
        $this->assertSame(429, $lastStatus);
    }

    /**
     * @param array<string, mixed> $overrides
     */
    private function insertPost(string $slug, string $status, array $overrides = []): void
    {
        $this->db->table('posts')->insert(array_merge([
            'title'        => ucfirst($slug),
            'slug'         => $slug,
            'status'       => $status,
            'published_at' => $status === 'published' ? date('Y-m-d H:i:s') : null,
        ], $overrides));
    }
}

<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PostApiTest extends CIUnitTestCase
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

        service('cache')->clean();
    }

    public function testIndexReturnsOnlyPublishedPosts(): void
    {
        $this->createPost(['title' => 'Live', 'slug' => 'live', 'status' => 'published', 'published_at' => '2026-01-02 00:00:00']);
        $this->createPost(['title' => 'Draft', 'slug' => 'draft']);

        $result = $this->get('api/v1/posts');

        $result->assertStatus(200);

        $body = json_decode($result->getJSON(), true);

        $this->assertTrue($body['success']);
        $this->assertCount(1, $body['data']);
        $this->assertSame('live', $body['data'][0]['slug']);
        $this->assertSame(0, $body['data'][0]['views_count']);
        $this->assertNull($body['data'][0]['featured_media']);
        $this->assertSame(1, $body['meta']['total']);
        $this->assertSame(1, $body['meta']['page']);
        $this->assertSame(10, $body['meta']['per_page']);
    }

    public function testIndexFiltersByCategory(): void
    {
        $news = $this->createCategory('news', 'News');
        $tech = $this->createCategory('tech', 'Tech');

        $this->createPost(['slug' => 'news-post', 'status' => 'published', 'category_id' => $news]);
        $this->createPost(['slug' => 'tech-post', 'status' => 'published', 'category_id' => $tech]);

        $body = json_decode($this->get('api/v1/posts?category=news')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('news-post', $body['data'][0]['slug']);
        $this->assertSame('news', $body['data'][0]['category']['slug']);
    }

    public function testIndexWithUnknownCategoryReturnsEmptyPage(): void
    {
        $this->createPost(['slug' => 'news-post', 'status' => 'published']);

        $body = json_decode($this->get('api/v1/posts?category=missing')->getJSON(), true);

        $this->assertSame([], $body['data']);
        $this->assertSame(0, $body['meta']['total']);
        $this->assertSame(0, $body['meta']['total_pages']);
    }

    public function testIndexFiltersFeaturedPosts(): void
    {
        $this->createPost(['slug' => 'featured', 'status' => 'published', 'is_featured' => 1]);
        $this->createPost(['slug' => 'normal', 'status' => 'published']);

        $body = json_decode($this->get('api/v1/posts?featured=1')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('featured', $body['data'][0]['slug']);
    }

    public function testIndexClampsPaginationInput(): void
    {
        $this->createPost(['slug' => 'post', 'status' => 'published']);

        $body = json_decode($this->get('api/v1/posts?per_page=500&page=0')->getJSON(), true);

        $this->assertSame(50, $body['meta']['per_page']);
        $this->assertSame(1, $body['meta']['page']);
    }

    public function testShowReturnsPublishedDetail(): void
    {
        $categoryId = $this->createCategory('news', 'News');
        $this->createPost([
            'slug'        => 'hello',
            'status'      => 'published',
            'content_md'  => '# Hello',
            'category_id' => $categoryId,
        ]);

        $result = $this->get('api/v1/posts/hello');

        $result->assertStatus(200);

        $body = json_decode($result->getJSON(), true);

        $this->assertSame('# Hello', $body['data']['content_md']);
        $this->assertSame('news', $body['data']['category']['slug']);
    }

    public function testShowDraftReturns404(): void
    {
        $this->createPost(['slug' => 'draft-post']);

        $result = $this->get('api/v1/posts/draft-post');

        $result->assertStatus(404);

        $body = json_decode($result->getJSON(), true);

        $this->assertFalse($body['success']);
    }

    public function testListAndDetailIncludeFeaturedMedia(): void
    {
        $mediaId = $this->createMedia('ai-image.jpg');
        $this->createPost(['slug' => 'with-media', 'status' => 'published', 'featured_media_id' => $mediaId]);

        $list = json_decode($this->get('api/v1/posts')->getJSON(), true);
        $item = $list['data'][0];

        $this->assertSame($mediaId, $item['featured_media']['id']);
        $this->assertSame('/uploads/demo/ai-image.jpg', $item['featured_media']['url_path']);
        $this->assertSame(1600, $item['featured_media']['width']);
        $this->assertSame(900, $item['featured_media']['height']);

        $detail = json_decode($this->get('api/v1/posts/with-media')->getJSON(), true);

        $this->assertSame($mediaId, $detail['data']['featured_media']['id']);
        $this->assertSame('Ilustrasi AI', $detail['data']['featured_media']['alt_text']);
    }

    public function testFirstViewCountsAndRepeatedViewDoesNot(): void
    {
        $postId = $this->createPost(['slug' => 'live', 'status' => 'published']);

        $first  = json_decode($this->post('api/v1/posts/live/view')->getJSON(), true);
        $second = json_decode($this->post('api/v1/posts/live/view')->getJSON(), true);

        $this->assertTrue($first['data']['counted']);
        $this->assertSame(1, $first['data']['views_count']);
        $this->assertFalse($second['data']['counted']);
        $this->assertSame(1, $second['data']['views_count']);

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();
        $this->assertSame(1, (int) $post['views_count']);
    }

    public function testViewDraftReturns404WithoutIncrementing(): void
    {
        $postId = $this->createPost(['slug' => 'draft-post']);

        $result = $this->post('api/v1/posts/draft-post/view');

        $result->assertStatus(404);

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();
        $this->assertSame(0, (int) $post['views_count']);
    }

    private function createCategory(string $slug, string $name): int
    {
        $this->db->table('categories')->insert([
            'name' => $name,
            'slug' => $slug,
        ]);

        return (int) $this->db->insertID();
    }

    private function createMedia(string $filename): int
    {
        $this->db->table('media')->insert([
            'filename'      => $filename,
            'original_name' => $filename,
            'mime_type'     => 'image/jpeg',
            'size_bytes'    => 2048,
            'width'         => 1600,
            'height'        => 900,
            'url_path'      => '/uploads/demo/' . $filename,
            'alt_text'      => 'Ilustrasi AI',
        ]);

        return (int) $this->db->insertID();
    }

    /**
     * @param array<string, mixed> $overrides
     */
    private function createPost(array $overrides = []): int
    {
        $this->db->table('posts')->insert(array_merge([
            'title'  => 'Post',
            'slug'   => 'post',
            'status' => 'draft',
        ], $overrides));

        return (int) $this->db->insertID();
    }
}

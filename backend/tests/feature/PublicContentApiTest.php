<?php

use App\Libraries\SettingsService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PublicContentApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testCategoriesIncludePublishedCounts(): void
    {
        $news = $this->createCategory('news', 'News');
        $empty = $this->createCategory('empty', 'Empty');

        $this->createPost('published', $news);
        $this->createPost('published', $news);
        $this->createPost('draft', $news);

        $body = json_decode($this->get('api/v1/categories')->getJSON(), true);

        $categories = array_column($body['data'], null, 'slug');

        $this->assertSame(2, $categories['news']['posts_count']);
        $this->assertSame(0, $categories['empty']['posts_count']);
    }

    public function testSettingsReturnDefaults(): void
    {
        $body = json_decode($this->get('api/v1/settings')->getJSON(), true);

        $this->assertSame(SettingsService::DEFAULTS['site_name'], $body['data']['site_name']);
        $this->assertArrayHasKey('author_bio', $body['data']);
    }

    public function testSitemapExcludesDrafts(): void
    {
        $this->createPost('published', null, ['slug' => 'published-one']);
        $this->createPost('draft', null, ['slug' => 'draft-one']);

        $body = json_decode($this->get('api/v1/sitemap-data')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('published-one', $body['data'][0]['slug']);
    }

    public function testRelatedPostsUseSameCategoryAndExcludeCurrent(): void
    {
        $category = $this->createCategory('ai', 'AI');
        $this->createPost('published', $category, ['slug' => 'current']);
        $this->createPost('published', $category, ['slug' => 'peer-one']);
        $this->createPost('published', $category, ['slug' => 'peer-two']);
        $this->createPost('published', null, ['slug' => 'other']);

        $body = json_decode($this->get('api/v1/posts/current/related')->getJSON(), true);

        $slugs = array_column($body['data'], 'slug');
        $this->assertContains('peer-one', $slugs);
        $this->assertContains('peer-two', $slugs);
        $this->assertNotContains('current', $slugs);
        $this->assertNotContains('other', $slugs);
    }

    public function testRelatedFallsBackToLatestWhenCategoryHasNoPeers(): void
    {
        $category = $this->createCategory('solo', 'Solo');
        $this->createPost('published', $category, ['slug' => 'solo-post']);
        $this->createPost('published', null, ['slug' => 'latest-post']);

        $body = json_decode($this->get('api/v1/posts/solo-post/related')->getJSON(), true);

        $this->assertSame('latest-post', $body['data'][0]['slug']);
    }

    public function testSearchMatchesPublishedPostsOnly(): void
    {
        $this->createPost('published', null, [
            'slug' => 'transformer-post',
            'title' => 'Cara Kerja Transformer',
        ]);
        $this->createPost('draft', null, [
            'slug' => 'draft-transformer',
            'title' => 'Draft Transformer',
        ]);

        $body = json_decode($this->get('api/v1/posts?q=transformer')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('transformer-post', $body['data'][0]['slug']);
    }

    public function testSearchSplitsPunctuationIntoTokens(): void
    {
        $this->createPost('published', null, ['slug' => 'plain', 'title' => 'Plain title']);
        $this->createPost('published', null, ['slug' => 'percent', 'title' => '100% guide']);

        $body = json_decode($this->get('api/v1/posts?q=100%25')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('percent', $body['data'][0]['slug']);
    }

    private function createCategory(string $slug, string $name): int
    {
        $this->db->table('categories')->insert([
            'name' => $name,
            'slug' => $slug,
        ]);

        return (int) $this->db->insertID();
    }

    /**
     * @param array<string, mixed> $overrides
     */
    private function createPost(string $status, ?int $categoryId, array $overrides = []): int
    {
        $this->db->table('posts')->insert(array_merge([
            'category_id' => $categoryId,
            'title'       => 'Post',
            'slug'        => 'post-' . bin2hex(random_bytes(3)),
            'status'      => $status,
            'published_at' => $status === 'published' ? '2026-12-01 00:00:00' : null,
        ], $overrides));

        return (int) $this->db->insertID();
    }
}

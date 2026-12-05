<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AdminPostApiTest extends CIUnitTestCase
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

    public function testAdminListRequiresAuthentication(): void
    {
        $this->get('api/v1/admin/posts')->assertStatus(401);
    }

    public function testAdminListFiltersByStatus(): void
    {
        $this->insertPost('draft', 'draft-post');
        $this->insertPost('published', 'published-post');

        $body = json_decode($this->auth()->get('api/v1/admin/posts?status=draft')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('draft-post', $body['data'][0]['slug']);
        $this->assertSame(1, $body['meta']['total']);
    }

    public function testCreatePostGeneratesSlugAndPublishMetadata(): void
    {
        $category = $this->createCategory('ai', 'AI');

        $result = $this->jsonAuth()->post('api/v1/admin/posts', [
            'title'       => 'Café & AI: Panduan 2026!',
            'content_md'  => "## Heading\n\n" . str_repeat('word ', 250),
            'status'      => 'published',
            'category_id' => $category,
            'excerpt'     => 'Excerpt',
        ]);

        $result->assertStatus(201);

        $body = json_decode($result->getJSON(), true);
        $post = $body['data'];

        $this->assertSame('cafe-ai-panduan-2026', $post['slug']);
        $this->assertSame('published', $post['status']);
        $this->assertSame($category, $post['category_id']);
        $this->assertGreaterThan(1, $post['reading_time_min']);
        $this->assertNotNull($post['published_at']);
    }

    public function testDuplicateGeneratedSlugGetsSuffix(): void
    {
        $this->insertPost('draft', 'same-title');

        $result = $this->jsonAuth()->post('api/v1/admin/posts', [
            'title'  => 'Same Title',
            'status' => 'draft',
        ]);

        $result->assertStatus(201);
        $this->assertSame('same-title-2', json_decode($result->getJSON(), true)['data']['slug']);
    }

    public function testCreateRejectsInvalidCategoryAndStatus(): void
    {
        $this->jsonAuth()->post('api/v1/admin/posts', [
            'title'       => 'Bad',
            'status'      => 'scheduled',
            'category_id' => 999,
        ])->assertStatus(422);
    }

    public function testUpdatePreservesSlugAndPublishesDraft(): void
    {
        $created = json_decode($this->jsonAuth()->post('api/v1/admin/posts', [
            'title'  => 'Original Title',
            'status' => 'draft',
        ])->getJSON(), true)['data'];

        $result = $this->jsonAuth()->put('api/v1/admin/posts/' . $created['id'], [
            'title'  => 'A Completely New Title',
            'status' => 'published',
        ]);

        $result->assertStatus(200);

        $post = json_decode($result->getJSON(), true)['data'];

        $this->assertSame($created['slug'], $post['slug']);
        $this->assertSame('published', $post['status']);
        $this->assertNotNull($post['published_at']);
    }

    public function testDeleteRemovesPost(): void
    {
        $post = $this->insertPost('published', 'delete-me');

        $this->auth()->delete('api/v1/admin/posts/' . $post)->assertStatus(200);
        $this->assertSame(0, $this->db->table('posts')->where('id', $post)->countAllResults());
        $this->auth()->delete('api/v1/admin/posts/' . $post)->assertStatus(404);
    }

    public function testShowMissingPostReturns404(): void
    {
        $this->auth()->get('api/v1/admin/posts/999')->assertStatus(404);
    }

    private function auth()
    {
        return $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token(),
        ]);
    }

    private function jsonAuth()
    {
        return $this->withBodyFormat('json')->withHeaders([
            'Authorization' => 'Bearer ' . $this->token(),
        ]);
    }

    private function token(): string
    {
        return (new JwtService(str_repeat('a', 40), 'test-issuer', 'test-audience', 900))
            ->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);
    }

    private function createCategory(string $slug, string $name): int
    {
        $this->db->table('categories')->insert(['name' => $name, 'slug' => $slug]);

        return (int) $this->db->insertID();
    }

    private function insertPost(string $status, string $slug): int
    {
        $this->db->table('posts')->insert([
            'title'        => ucfirst($slug),
            'slug'         => $slug,
            'status'       => $status,
            'published_at' => $status === 'published' ? date('Y-m-d H:i:s') : null,
        ]);

        return (int) $this->db->insertID();
    }
}

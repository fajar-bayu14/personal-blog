<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AdminCategorySettingsStatsTest extends CIUnitTestCase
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

    public function testCreateCategoryGeneratesUniqueSlug(): void
    {
        $first = json_decode($this->jsonAuth()->post('api/v1/admin/categories', ['name' => 'AI News'])->getJSON(), true);
        $second = json_decode($this->jsonAuth()->post('api/v1/admin/categories', ['name' => 'AI News'])->getJSON(), true);

        $this->assertSame('ai-news', $first['data']['slug']);
        $this->assertSame('ai-news-2', $second['data']['slug']);
    }

    public function testUpdateCategoryKeepsSlug(): void
    {
        $created = json_decode($this->jsonAuth()->post('api/v1/admin/categories', [
            'name' => 'Original',
        ])->getJSON(), true)['data'];

        $updated = $this->jsonAuth()->put('api/v1/admin/categories/' . $created['id'], [
            'name'        => 'Renamed',
            'description' => 'Updated',
        ]);

        $updated->assertStatus(200);
        $data = json_decode($updated->getJSON(), true)['data'];

        $this->assertSame('original', $data['slug']);
        $this->assertSame('Renamed', $data['name']);
    }

    public function testDeleteCategoryNullsPostReference(): void
    {
        $category = json_decode($this->jsonAuth()->post('api/v1/admin/categories', [
            'name' => 'Temporary',
        ])->getJSON(), true)['data'];

        $this->db->table('posts')->insert([
            'title'       => 'Post',
            'slug'        => 'post',
            'status'      => 'published',
            'category_id' => $category['id'],
        ]);
        $postId = (int) $this->db->insertID();

        $this->auth()->delete('api/v1/admin/categories/' . $category['id'])->assertStatus(200);

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();
        $this->assertNull($post['category_id']);
    }

    public function testSettingsUpdateAndPublicRead(): void
    {
        $this->jsonAuth()->put('api/v1/admin/settings', [
            'site_name'      => 'AI Field Notes',
            'author_bio'     => 'Notes on applied AI.',
            'unknown_key'    => 'ignored',
        ])->assertStatus(200);

        $body = json_decode($this->get('api/v1/settings')->getJSON(), true);

        $this->assertSame('AI Field Notes', $body['data']['site_name']);
        $this->assertSame('Notes on applied AI.', $body['data']['author_bio']);
        $this->assertArrayNotHasKey('unknown_key', $body['data']);
    }

    public function testStatsMatchDatabase(): void
    {
        $category = $this->db->table('categories')->insert(['name' => 'AI', 'slug' => 'ai']) ? (int) $this->db->insertID() : 0;
        $this->db->table('posts')->insert([
            'category_id' => $category,
            'title'       => 'Published',
            'slug'        => 'published',
            'status'      => 'published',
            'views_count' => 12,
        ]);
        $this->db->table('posts')->insert([
            'title'  => 'Draft',
            'slug'   => 'draft',
            'status' => 'draft',
        ]);
        $this->db->table('media')->insert([
            'filename'      => str_repeat('a', 32) . '.webp',
            'original_name' => 'image.jpg',
            'mime_type'     => 'image/webp',
            'size_bytes'    => 100,
            'width'         => 10,
            'height'        => 10,
            'url_path'      => '/uploads/media/' . str_repeat('a', 32) . '.webp',
        ]);

        $body = json_decode($this->auth()->get('api/v1/admin/stats')->getJSON(), true);

        $this->assertSame(2, $body['data']['total_posts']);
        $this->assertSame(1, $body['data']['published_posts']);
        $this->assertSame(1, $body['data']['draft_posts']);
        $this->assertSame(12, $body['data']['total_views']);
        $this->assertSame(1, $body['data']['total_categories']);
        $this->assertSame(1, $body['data']['total_media']);
        $this->assertCount(2, $body['data']['recent_posts']);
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
}

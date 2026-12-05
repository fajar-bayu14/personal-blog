<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PublicCacheTest extends CIUnitTestCase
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

        $this->db->table('posts')->insert([
            'title'        => 'Cacheable',
            'slug'         => 'cacheable',
            'status'       => 'published',
            'published_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function testPublicListReturnsEtagAnd304(): void
    {
        $first = $this->get('api/v1/posts');

        $first->assertStatus(200);
        $etag = $first->response()->getHeaderLine('ETag');

        $this->assertNotSame('', $etag);
        $this->assertStringContainsString('public', $first->response()->getHeaderLine('Cache-Control'));
        $this->assertStringNotContainsString('no-store', $first->response()->getHeaderLine('Cache-Control'));

        $second = $this->withHeaders(['If-None-Match' => $etag])->get('api/v1/posts');

        $second->assertStatus(304);
        $this->assertSame($etag, $second->response()->getHeaderLine('ETag'));
    }

    public function testCategoriesAndSettingsAreCacheable(): void
    {
        foreach (['api/v1/categories', 'api/v1/settings', 'api/v1/sitemap-data'] as $path) {
            $response = $this->get($path);

            $response->assertStatus(200);
            $this->assertStringContainsString('public', $response->response()->getHeaderLine('Cache-Control'));
            $this->assertNotSame('', $response->response()->getHeaderLine('ETag'));
        }
    }

    public function testAdminResponsesAreNotPubliclyCacheable(): void
    {
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . (new JwtService(str_repeat('a', 40), 'test-issuer', 'test-audience', 900))
                ->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']),
        ])->get('api/v1/admin/posts');

        $response->assertStatus(200);
        $this->assertStringContainsString('no-store', $response->response()->getHeaderLine('Cache-Control'));
    }
}

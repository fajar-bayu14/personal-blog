<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AdminTagApiTest extends CIUnitTestCase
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

    public function testTagWritesRequireAuth(): void
    {
        $this->post('api/v1/admin/tags', ['name' => 'AI'])->assertStatus(401);
    }

    public function testCreateUpdateDeleteTag(): void
    {
        $created = json_decode($this->jsonAuth()->post('api/v1/admin/tags', ['name' => 'Next.js'])->getJSON(), true)['data'];

        $this->assertSame('next-js', $created['slug']);

        $updated = $this->jsonAuth()->put('api/v1/admin/tags/' . $created['id'], ['name' => 'Next.js Pro']);
        $updated->assertStatus(200);
        $this->assertSame('next-js', json_decode($updated->getJSON(), true)['data']['slug']);

        $this->auth()->delete('api/v1/admin/tags/' . $created['id'])->assertStatus(200);
        $this->assertSame(0, $this->db->table('tags')->countAllResults());
    }

    public function testDuplicateTagNameGetsUniqueSlug(): void
    {
        $first  = json_decode($this->jsonAuth()->post('api/v1/admin/tags', ['name' => 'AI'])->getJSON(), true)['data'];
        $second = json_decode($this->jsonAuth()->post('api/v1/admin/tags', ['name' => 'AI'])->getJSON(), true)['data'];

        $this->assertSame('ai', $first['slug']);
        $this->assertSame('ai-2', $second['slug']);
    }

    public function testPostCreateAndUpdateSyncTags(): void
    {
        $first  = json_decode($this->jsonAuth()->post('api/v1/admin/tags', ['name' => 'AI'])->getJSON(), true)['data'];
        $second = json_decode($this->jsonAuth()->post('api/v1/admin/tags', ['name' => 'Web'])->getJSON(), true)['data'];

        $post = json_decode($this->jsonAuth()->post('api/v1/admin/posts', [
            'title'   => 'Tagged Post',
            'status'  => 'draft',
            'tag_ids' => [$first['id']],
        ])->getJSON(), true)['data'];

        $this->assertSame(['AI'], array_column($post['tags'], 'name'));

        $updated = $this->jsonAuth()->put('api/v1/admin/posts/' . $post['id'], [
            'tag_ids' => [$second['id']],
        ]);
        $updated->assertStatus(200);
        $this->assertSame(['Web'], array_column(json_decode($updated->getJSON(), true)['data']['tags'], 'name'));

        $this->jsonAuth()->post('api/v1/admin/posts', [
            'title'   => 'Bad Tag Post',
            'status'  => 'draft',
            'tag_ids' => [9999],
        ])->assertStatus(422);
    }

    private function auth()
    {
        return $this->withHeaders(['Authorization' => 'Bearer ' . $this->token()]);
    }

    private function jsonAuth()
    {
        return $this->withBodyFormat('json')->withHeaders(['Authorization' => 'Bearer ' . $this->token()]);
    }

    private function token(): string
    {
        return (new JwtService(str_repeat('a', 40), 'test-issuer', 'test-audience', 900))
            ->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);
    }
}

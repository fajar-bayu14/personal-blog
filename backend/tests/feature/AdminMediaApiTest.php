<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AdminMediaApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    /**
     * @var list<string>
     */
    private array $createdFiles = [];

    protected function setUp(): void
    {
        parent::setUp();

        $_ENV['JWT_SECRET']      = str_repeat('a', 40);
        $_ENV['JWT_ISSUER']      = 'test-issuer';
        $_ENV['JWT_AUDIENCE']    = 'test-audience';
        $_ENV['JWT_ACCESS_TTL']  = '900';
        $_ENV['JWT_REFRESH_TTL'] = '604800';

        service('cache')->clean();
    }

    protected function tearDown(): void
    {
        foreach ($this->createdFiles as $file) {
            @unlink($file);
        }

        parent::tearDown();
    }

    public function testListRequiresAuthentication(): void
    {
        $this->get('api/v1/admin/media')->assertStatus(401);
    }

    public function testListReturnsMedia(): void
    {
        $this->insertMedia();

        $result = $this->auth()->get('api/v1/admin/media');
        $result->assertStatus(200);

        $body = json_decode($result->getJSON(), true);

        $this->assertTrue($body['success']);
        $this->assertCount(1, $body['data']);
        $this->assertSame(str_repeat('a', 32) . '.webp', $body['data'][0]['filename']);
        $this->assertSame(1, $body['meta']['total']);
    }

    public function testDeleteRemovesFileAndRow(): void
    {
        $media = $this->insertMedia();
        $file  = $this->createFile($media['filename']);

        $result = $this->auth()->delete('api/v1/admin/media/' . $media['id']);

        $result->assertStatus(200);
        $this->assertFileDoesNotExist($file);
        $this->assertSame(0, $this->db->table('media')->countAllResults());
    }

    public function testDeleteMissingReturns404(): void
    {
        $this->auth()->delete('api/v1/admin/media/999')->assertStatus(404);
    }

    public function testUploadRequiresAuthentication(): void
    {
        $this->post('api/v1/admin/media')->assertStatus(401);
    }

    public function testUploadValidatesAndThrottles(): void
    {
        $request = $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token(),
        ]);

        for ($i = 0; $i < 20; $i++) {
            $request->post('api/v1/admin/media')->assertStatus(422);
        }

        $request->post('api/v1/admin/media')->assertStatus(429);
    }

    private function token(): string
    {
        $jwt = new JwtService(str_repeat('a', 40), 'test-issuer', 'test-audience', 900);

        return $jwt->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);
    }

    private function auth()
    {
        return $this->withHeaders([
            'Authorization' => 'Bearer ' . $this->token(),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function insertMedia(): array
    {
        $filename = str_repeat('a', 32) . '.webp';

        $this->db->table('media')->insert([
            'filename'      => $filename,
            'original_name' => 'test.jpg',
            'mime_type'     => 'image/webp',
            'size_bytes'    => 1024,
            'width'         => 10,
            'height'        => 10,
            'url_path'      => '/uploads/media/' . $filename,
            'alt_text'      => 'Test',
            'created_at'    => date('Y-m-d H:i:s'),
            'updated_at'    => date('Y-m-d H:i:s'),
        ]);

        return [
            'id'       => (int) $this->db->insertID(),
            'filename' => $filename,
        ];
    }

    private function createFile(string $filename): string
    {
        $directory = WRITEPATH . 'uploads/media';

        if (! is_dir($directory)) {
            mkdir($directory, 0775, true);
        }

        $path = $directory . '/' . $filename;
        file_put_contents($path, 'webp');
        $this->createdFiles[] = $path;

        return $path;
    }
}

<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class AuthApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    private string $email;

    protected function setUp(): void
    {
        parent::setUp();

        $this->resetServices();

        $this->email = 'admin-' . bin2hex(random_bytes(4)) . '@example.com';

        $_ENV['JWT_SECRET']      = str_repeat('a', 40);
        $_ENV['JWT_ISSUER']      = 'test-issuer';
        $_ENV['JWT_AUDIENCE']    = 'test-audience';
        $_ENV['JWT_ACCESS_TTL']  = '900';
        $_ENV['JWT_REFRESH_TTL'] = '604800';
        $_ENV['ADMIN_EMAIL']     = $this->email;
        $_ENV['ADMIN_PASSWORD']  = 'Test-Password-2026!';
        $_ENV['ADMIN_NAME']      = 'Admin';

        service('cache')->clean();
        $this->seed('AdminUserSeeder');
    }

    public function testLoginReturnsTokensAndPublicUser(): void
    {
        $result = $this->login();

        $result->assertStatus(200);

        $body = json_decode($result->getJSON(), true);

        $this->assertTrue($body['success']);
        $this->assertNotEmpty($body['data']['access_token']);
        $this->assertNotEmpty($body['data']['refresh_token']);
        $this->assertSame('Bearer', $body['data']['token_type']);
        $this->assertSame(900, $body['data']['expires_in']);
        $this->assertSame($this->email, $body['data']['user']['email']);
        $this->assertArrayNotHasKey('password_hash', $body['data']['user']);
        $this->assertStringNotContainsString('password_hash', $result->getJSON());
    }

    public function testWrongPasswordReturns401(): void
    {
        $result = $this->withBodyFormat('json')->post('api/v1/auth/login', [
            'email'    => $this->email,
            'password' => 'wrong-password',
        ]);

        $result->assertStatus(401);

        $body = json_decode($result->getJSON(), true);

        $this->assertFalse($body['success']);
        $this->assertSame('Invalid credentials', $body['message']);
    }

    public function testMeRequiresValidAccessToken(): void
    {
        $login = json_decode($this->login()->getJSON(), true);
        $token = $login['data']['access_token'];

        $unauthorized = $this->get('api/v1/auth/me');
        $unauthorized->assertStatus(401);

        $invalid = $this->withHeaders(['Authorization' => 'Bearer not-a-token'])->get('api/v1/auth/me');
        $invalid->assertStatus(401);

        $authorized = $this->withHeaders(['Authorization' => 'Bearer ' . $token])->get('api/v1/auth/me');
        $authorized->assertStatus(200);

        $body = json_decode($authorized->getJSON(), true);
        $this->assertSame($this->email, $body['data']['email']);
    }

    public function testRefreshRotatesAndRejectsReusedToken(): void
    {
        $login       = json_decode($this->login()->getJSON(), true);
        $oldRefresh  = $login['data']['refresh_token'];

        $refresh = $this->withBodyFormat('json')->post('api/v1/auth/refresh', ['refresh_token' => $oldRefresh]);
        $refresh->assertStatus(200);

        $rotated = json_decode($refresh->getJSON(), true);
        $this->assertNotSame($oldRefresh, $rotated['data']['refresh_token']);
        $this->assertNotEmpty($rotated['data']['access_token']);

        $reuse = $this->withBodyFormat('json')->post('api/v1/auth/refresh', ['refresh_token' => $oldRefresh]);
        $reuse->assertStatus(401);

        $newRefresh = $this->withBodyFormat('json')->post('api/v1/auth/refresh', ['refresh_token' => $rotated['data']['refresh_token']]);
        $newRefresh->assertStatus(200);
    }

    public function testLogoutRevokesRefreshToken(): void
    {
        $login   = json_decode($this->login()->getJSON(), true);
        $refresh = $login['data']['refresh_token'];

        $logout = $this->withBodyFormat('json')->post('api/v1/auth/logout', ['refresh_token' => $refresh]);
        $logout->assertStatus(200);

        $reuse = $this->withBodyFormat('json')->post('api/v1/auth/refresh', ['refresh_token' => $refresh]);
        $reuse->assertStatus(401);
    }

    public function testLoginRateLimitReturns429(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->withBodyFormat('json')->post('api/v1/auth/login', [
                'email'    => 'rate-limit@example.com',
                'password' => 'wrong-password',
            ])->assertStatus(401);
        }

        $result = $this->withBodyFormat('json')->post('api/v1/auth/login', [
            'email'    => 'rate-limit@example.com',
            'password' => 'Test-Password-2026!',
        ]);

        $result->assertStatus(429);
    }

    public function testPerIpLoginBucketBlocksEmailRotation(): void
    {
        for ($i = 0; $i < 20; $i++) {
            $this->withBodyFormat('json')->post('api/v1/auth/login', [
                'email'    => 'rotating-' . $i . '@example.com',
                'password' => 'wrong-password',
            ])->assertStatus(401);
        }

        $result = $this->withBodyFormat('json')->post('api/v1/auth/login', [
            'email'    => 'rotating-final@example.com',
            'password' => 'wrong-password',
        ]);

        $result->assertStatus(429);
    }

    public function testPublicPostsStillWorkWithoutToken(): void
    {
        $this->db->table('posts')->insert([
            'title'  => 'Public',
            'slug'   => 'public',
            'status' => 'published',
        ]);

        $result = $this->get('api/v1/posts');

        $result->assertStatus(200);
        $this->assertCount(1, json_decode($result->getJSON(), true)['data']);
    }

    private function login()
    {
        return $this->withBodyFormat('json')->post('api/v1/auth/login', [
            'email'    => $this->email,
            'password' => 'Test-Password-2026!',
        ]);
    }
}

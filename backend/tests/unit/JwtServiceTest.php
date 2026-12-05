<?php

use App\Libraries\JwtService;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class JwtServiceTest extends CIUnitTestCase
{
    private const SECRET = '0123456789abcdef0123456789abcdef';

    public function testIssueAndVerifyAccessToken(): void
    {
        $jwt = new JwtService(self::SECRET, 'test-issuer', 'test-audience', 900);

        $token  = $jwt->issueAccessToken(['id' => 7, 'email' => 'admin@example.com']);
        $claims = $jwt->verifyAccessToken($token);

        $this->assertSame('7', $claims['sub']);
        $this->assertSame('admin@example.com', $claims['email']);
        $this->assertSame('access', $claims['type']);
        $this->assertSame('test-issuer', $claims['iss']);
        $this->assertSame('test-audience', $claims['aud']);
    }

    public function testTamperedTokenIsRejected(): void
    {
        $jwt   = new JwtService(self::SECRET);
        $token = $jwt->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);

        $this->expectException(RuntimeException::class);

        $jwt->verifyAccessToken($token . 'x');
    }

    public function testExpiredTokenIsRejected(): void
    {
        $jwt = new JwtService(self::SECRET, 'test-issuer', 'test-audience', -10);

        $token = $jwt->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);

        $this->expectException(RuntimeException::class);

        $jwt->verifyAccessToken($token);
    }

    public function testWrongSecretIsRejected(): void
    {
        $issuer = new JwtService(self::SECRET);
        $other  = new JwtService(str_repeat('b', 32));

        $token = $issuer->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);

        $this->expectException(RuntimeException::class);

        $other->verifyAccessToken($token);
    }

    public function testShortSecretIsRejected(): void
    {
        $this->expectException(RuntimeException::class);

        new JwtService('too-short');
    }
}

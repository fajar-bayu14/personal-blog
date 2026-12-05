<?php

declare(strict_types=1);

namespace App\Libraries;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use RuntimeException;
use Throwable;

final class JwtService
{
    private string $secret;
    private string $issuer;
    private string $audience;
    private int $accessTtl;

    public function __construct(
        ?string $secret = null,
        ?string $issuer = null,
        ?string $audience = null,
        ?int $accessTtl = null,
    ) {
        $this->secret    = $secret ?? (string) env('JWT_SECRET', '');
        $this->issuer    = $issuer ?? (string) env('JWT_ISSUER', 'my-blog-api');
        $this->audience  = $audience ?? (string) env('JWT_AUDIENCE', 'my-blog-frontend');
        $this->accessTtl = $accessTtl ?? (int) env('JWT_ACCESS_TTL', 900);

        if (strlen($this->secret) < 32) {
            throw new RuntimeException('JWT_SECRET must be set to at least 32 characters.');
        }
    }

    /**
     * @param array<string, mixed> $user
     */
    public function issueAccessToken(array $user): string
    {
        $now = time();

        return JWT::encode([
            'iss'   => $this->issuer,
            'aud'   => $this->audience,
            'iat'   => $now,
            'exp'   => $now + $this->accessTtl,
            'sub'   => (string) $user['id'],
            'email' => $user['email'],
            'type'  => 'access',
        ], $this->secret, 'HS256');
    }

    /**
     * @return array<string, mixed>
     */
    public function verifyAccessToken(string $token): array
    {
        try {
            $claims = (array) JWT::decode($token, new Key($this->secret, 'HS256'));
        } catch (Throwable $e) {
            throw new RuntimeException('Invalid access token.', 0, $e);
        }

        if (($claims['iss'] ?? null) !== $this->issuer
            || ($claims['aud'] ?? null) !== $this->audience
            || ($claims['type'] ?? null) !== 'access'
            || ! isset($claims['sub'])) {
            throw new RuntimeException('Invalid access token claims.');
        }

        return $claims;
    }

    public function accessTtl(): int
    {
        return $this->accessTtl;
    }
}

<?php

declare(strict_types=1);

namespace App\Libraries;

use CodeIgniter\Database\BaseConnection;
use Throwable;

final class AuthService
{
    private JwtService $jwt;
    private BaseConnection $db;
    private int $refreshTtl;

    /**
     * @var array<string, mixed>|null
     */
    private ?array $claims = null;

    public function __construct(?JwtService $jwt = null, ?BaseConnection $db = null, ?int $refreshTtl = null)
    {
        $this->jwt        = $jwt ?? new JwtService();
        $this->db         = $db ?? db_connect();
        $this->refreshTtl = $refreshTtl ?? (int) env('JWT_REFRESH_TTL', 604800);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function login(string $email, string $password): ?array
    {
        $user = $this->db->table('users')
            ->where('email', strtolower(trim($email)))
            ->get()
            ->getRowArray();

        if ($user === null || ! password_verify($password, $user['password_hash'])) {
            return null;
        }

        return $this->issueTokenPair($user);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function refresh(string $refreshToken): ?array
    {
        $hash = hash('sha256', $refreshToken);
        $now  = date('Y-m-d H:i:s');

        $row = $this->db->table('auth_refresh_tokens')
            ->where('token_hash', $hash)
            ->where('revoked_at', null)
            ->where('expires_at >=', $now)
            ->get()
            ->getRowArray();

        if ($row === null) {
            return null;
        }

        $this->db->transBegin();

        try {
            $this->db->table('auth_refresh_tokens')
                ->where('id', $row['id'])
                ->where('revoked_at', null)
                ->update(['revoked_at' => $now]);

            if ($this->db->affectedRows() === 0) {
                $this->db->transRollback();

                return null;
            }

            $user = $this->findUser((int) $row['user_id']);

            if ($user === null) {
                $this->db->transRollback();

                return null;
            }

            $tokens = $this->issueTokenPair($user);
            $this->db->transCommit();

            return $tokens;
        } catch (Throwable $e) {
            $this->db->transRollback();

            throw $e;
        }
    }

    public function logout(string $refreshToken): void
    {
        $this->db->table('auth_refresh_tokens')
            ->where('token_hash', hash('sha256', $refreshToken))
            ->where('revoked_at', null)
            ->update(['revoked_at' => date('Y-m-d H:i:s')]);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function authenticate(string $token): ?array
    {
        try {
            $claims = $this->jwt->verifyAccessToken($token);
        } catch (Throwable) {
            return null;
        }

        $this->claims = $claims;

        return $claims;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function currentUser(): ?array
    {
        $sub = $this->claims['sub'] ?? null;

        if (! is_numeric($sub)) {
            return null;
        }

        return $this->findUser((int) $sub);
    }

    /**
     * @return array<string, mixed>|null
     */
    public function claims(): ?array
    {
        return $this->claims;
    }

    /**
     * @param array<string, mixed> $claims
     */
    public function setClaims(array $claims): void
    {
        $this->claims = $claims;
    }

    /**
     * @param array<string, mixed> $user
     *
     * @return array<string, mixed>
     */
    private function issueTokenPair(array $user): array
    {
        $refresh = bin2hex(random_bytes(32));
        $now     = time();

        $this->db->table('auth_refresh_tokens')->insert([
            'user_id'    => $user['id'],
            'token_hash' => hash('sha256', $refresh),
            'expires_at' => date('Y-m-d H:i:s', $now + $this->refreshTtl),
            'revoked_at' => null,
            'created_at' => date('Y-m-d H:i:s', $now),
        ]);

        return [
            'access_token'  => $this->jwt->issueAccessToken($user),
            'refresh_token' => $refresh,
            'token_type'    => 'Bearer',
            'expires_in'    => $this->jwt->accessTtl(),
            'user'          => $this->publicUser($user),
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    private function findUser(int $id): ?array
    {
        $user = $this->db->table('users')
            ->select('id, name, email, bio, avatar_url, created_at')
            ->where('id', $id)
            ->get()
            ->getRowArray();

        return $user === null ? null : $this->publicUser($user);
    }

    /**
     * @param array<string, mixed> $user
     *
     * @return array<string, mixed>
     */
    private function publicUser(array $user): array
    {
        return [
            'id'         => (int) $user['id'],
            'name'       => $user['name'],
            'email'      => $user['email'],
            'bio'        => $user['bio'] ?? null,
            'avatar_url' => $user['avatar_url'] ?? null,
            'created_at' => $user['created_at'] ?? null,
        ];
    }
}

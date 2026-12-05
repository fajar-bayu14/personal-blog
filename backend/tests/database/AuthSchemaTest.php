<?php

use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class AuthSchemaTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testUsersTableHasExpectedColumns(): void
    {
        $fields = $this->db->getFieldNames($this->db->prefixTable('users'));

        foreach (['id', 'name', 'email', 'password_hash', 'bio', 'avatar_url', 'created_at', 'updated_at'] as $column) {
            $this->assertContains($column, $fields);
        }
    }

    public function testDuplicateEmailIsRejected(): void
    {
        $this->insertUser('admin@example.com');

        $this->expectException(DatabaseException::class);

        $this->insertUser('admin@example.com', 'Second');
    }

    public function testRefreshTokensTableHasExpectedColumns(): void
    {
        $fields = $this->db->getFieldNames($this->db->prefixTable('auth_refresh_tokens'));

        foreach (['id', 'user_id', 'token_hash', 'expires_at', 'revoked_at', 'created_at'] as $column) {
            $this->assertContains($column, $fields);
        }
    }

    public function testDuplicateTokenHashIsRejected(): void
    {
        $userId = $this->insertUser('admin@example.com');

        $this->insertToken($userId, 'hash');

        $this->expectException(DatabaseException::class);

        $this->insertToken($userId, 'hash');
    }

    public function testDeletingUserCascadesRefreshTokens(): void
    {
        $userId = $this->insertUser('admin@example.com');
        $this->insertToken($userId, 'hash');

        $this->db->table('users')->where('id', $userId)->delete();

        $this->assertSame(0, $this->db->table('auth_refresh_tokens')->countAllResults());
    }

    private function insertUser(string $email, string $name = 'Admin'): int
    {
        $this->db->table('users')->insert([
            'name'          => $name,
            'email'         => $email,
            'password_hash' => password_hash('secret', PASSWORD_ARGON2ID),
        ]);

        return (int) $this->db->insertID();
    }

    private function insertToken(int $userId, string $hash): int
    {
        $this->db->table('auth_refresh_tokens')->insert([
            'user_id'    => $userId,
            'token_hash' => $hash,
            'expires_at' => date('Y-m-d H:i:s', time() + 3600),
        ]);

        return (int) $this->db->insertID();
    }
}

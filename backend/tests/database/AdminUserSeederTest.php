<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class AdminUserSeederTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    /**
     * @var array<string, string|false>
     */
    private array $previousEnv = [];

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['ADMIN_EMAIL', 'ADMIN_PASSWORD', 'ADMIN_NAME'] as $key) {
            $this->previousEnv[$key] = getenv($key);
        }
    }

    protected function tearDown(): void
    {
        foreach ($this->previousEnv as $key => $value) {
            if ($value === false) {
                putenv($key);
                unset($_ENV[$key], $_SERVER[$key]);
            } else {
                putenv($key . '=' . $value);
                $_ENV[$key] = $value;
            }
        }

        parent::tearDown();
    }

    public function testSeedsAdminWithHashedPassword(): void
    {
        $this->setEnv('admin@example.com', 'Test-Password-2026!', 'Admin');

        $this->seed('AdminUserSeeder');

        $user = $this->db->table('users')->where('email', 'admin@example.com')->get()->getRowArray();

        $this->assertNotNull($user);
        $this->assertSame('Admin', $user['name']);
        $this->assertTrue(password_verify('Test-Password-2026!', $user['password_hash']));
        $this->assertSame('argon2id', password_get_info($user['password_hash'])['algoName']);
    }

    public function testRerunDoesNotDuplicateOrResetPassword(): void
    {
        $this->setEnv('admin@example.com', 'Old-Password-2026!', 'Admin');
        $this->seed('AdminUserSeeder');

        $this->setEnv('admin@example.com', 'New-Password-2026!', 'Renamed Admin');
        $this->seed('AdminUserSeeder');

        $this->assertSame(1, $this->db->table('users')->countAllResults());

        $user = $this->db->table('users')->where('email', 'admin@example.com')->get()->getRowArray();

        $this->assertSame('Renamed Admin', $user['name']);
        $this->assertTrue(password_verify('Old-Password-2026!', $user['password_hash']));
    }

    public function testMissingConfigurationFails(): void
    {
        $this->setEnv('', '', 'Admin');

        $this->expectException(RuntimeException::class);

        $this->seed('AdminUserSeeder');
    }

    public function testWeakPasswordFails(): void
    {
        $this->setEnv('admin@example.com', 'admin12345!', 'Admin');

        $this->expectException(RuntimeException::class);

        $this->seed('AdminUserSeeder');
    }

    private function setEnv(string $email, string $password, string $name): void
    {
        $_ENV['ADMIN_EMAIL']    = $email;
        $_ENV['ADMIN_PASSWORD'] = $password;
        $_ENV['ADMIN_NAME']     = $name;

        putenv('ADMIN_EMAIL=' . $email);
        putenv('ADMIN_PASSWORD=' . $password);
        putenv('ADMIN_NAME=' . $name);
    }
}

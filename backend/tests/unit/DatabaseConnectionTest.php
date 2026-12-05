<?php

use CodeIgniter\Test\CIUnitTestCase;
use Config\Database;

/**
 * @internal
 */
final class DatabaseConnectionTest extends CIUnitTestCase
{
    private string $directory;

    private string $path;

    protected function setUp(): void
    {
        parent::setUp();

        $this->directory = sys_get_temp_dir() . '/blog-db-' . bin2hex(random_bytes(4));
        mkdir($this->directory);
        $this->path = $this->directory . '/blog.db';
    }

    protected function tearDown(): void
    {
        foreach ([$this->path, $this->path . '-wal', $this->path . '-shm'] as $file) {
            if (is_file($file)) {
                unlink($file);
            }
        }
        if (is_dir($this->directory)) {
            rmdir($this->directory);
        }

        parent::tearDown();
    }

    public function testDefaultPrefixIsBlog(): void
    {
        $this->assertSame('blog_', config(Database::class)->default['DBPrefix']);
    }

    public function testPragmasAreAppliedOnConnect(): void
    {
        $config             = config(Database::class)->default;
        $config['database'] = $this->path;

        $db = Database::connect($config, false);

        $this->assertSame('SQLite3', $db->DBDriver);
        $this->assertSame('wal', strtolower((string) $this->pragma($db, 'journal_mode')));
        $this->assertSame('1', (string) $this->pragma($db, 'synchronous'));
        $this->assertSame('1', (string) $this->pragma($db, 'foreign_keys'));
        $this->assertSame('5000', (string) $this->pragma($db, 'busy_timeout'));
        $this->assertSame('2', (string) $this->pragma($db, 'temp_store'));
        $this->assertSame('-20000', (string) $this->pragma($db, 'cache_size'));

        $db->close();
    }

    private function pragma(object $db, string $name): mixed
    {
        $row = $db->query('PRAGMA ' . $name)->getRowArray();

        return array_values($row)[0] ?? null;
    }
}

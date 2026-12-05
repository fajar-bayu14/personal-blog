<?php

declare(strict_types=1);

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SQLite3;
use Throwable;
use ZipArchive;

class DbBackup extends BaseCommand
{
    protected $group       = 'Database';
    protected $name        = 'db:backup';
    protected $description = 'Create an atomic SQLite and uploads backup.';
    protected $usage       = 'db:backup [--keep 7]';

    public function run(array $params)
    {
        $keep      = max(1, (int) (CLI::getOption('keep') ?? env('BACKUP_KEEP', 7)));
        $base      = WRITEPATH . 'backups';
        $database  = WRITEPATH . 'database/blog.db';

        if (! is_dir($base) && ! mkdir($base, 0775, true) && ! is_dir($base)) {
            CLI::error('Unable to create backup directory.');

            return 1;
        }

        if (! is_file($database)) {
            CLI::error('Database file not found.');

            return 1;
        }

        $directory = $base . '/' . date('Ymd-His') . '-' . bin2hex(random_bytes(2));

        if (! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            CLI::error('Unable to create backup folder.');

            return 1;
        }

        try {
            $this->backupDatabase($database, $directory . '/blog.db');
            $this->archiveUploads([
                'writable' => WRITEPATH . 'uploads',
                'public'   => FCPATH . 'uploads',
            ], $directory . '/uploads.zip');

            $manifest = [
                'created_at'    => date(DATE_ATOM),
                'database_size' => filesize($directory . '/blog.db'),
                'uploads_size'  => is_file($directory . '/uploads.zip') ? filesize($directory . '/uploads.zip') : 0,
            ];

            file_put_contents($directory . '/manifest.json', json_encode($manifest, JSON_PRETTY_PRINT));
        } catch (Throwable $e) {
            CLI::error('Backup failed: ' . $e->getMessage());
            $this->removeDirectory($directory);

            return 1;
        }

        $this->applyRetention($base, $keep);

        CLI::write('Backup created: ' . $directory, 'green');

        return 0;
    }

    private function backupDatabase(string $sourcePath, string $destinationPath): void
    {
        $source      = new SQLite3($sourcePath, SQLITE3_OPEN_READONLY);
        $destination = new SQLite3($destinationPath);

        try {
            if (! $source->backup($destination)) {
                throw new \RuntimeException('SQLite backup failed.');
            }
        } finally {
            $destination->close();
            $source->close();
        }
    }

    /**
     * @param array<string, string> $roots prefix => directory
     */
    private function archiveUploads(array $roots, string $archivePath): void
    {
        $zip = new ZipArchive();

        if ($zip->open($archivePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            throw new \RuntimeException('Unable to create uploads archive.');
        }

        foreach ($roots as $prefix => $uploads) {
            if (! is_dir($uploads)) {
                continue;
            }

            $files = new RecursiveIteratorIterator(
                new RecursiveDirectoryIterator($uploads, \FilesystemIterator::SKIP_DOTS),
            );

            foreach ($files as $file) {
                if ($file->isFile()) {
                    $path = $file->getPathname();
                    $zip->addFile($path, $prefix . '/' . ltrim(str_replace($uploads, '', $path), '/\\'));
                }
            }
        }

        $zip->close();
    }

    private function applyRetention(string $base, int $keep): void
    {
        $directories = glob($base . '/20*', GLOB_ONLYDIR) ?: [];
        rsort($directories);

        foreach (array_slice($directories, $keep) as $old) {
            $this->removeDirectory($old);
        }
    }

    private function removeDirectory(string $directory): void
    {
        if (! is_dir($directory)) {
            return;
        }

        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($directory, \FilesystemIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST,
        );

        foreach ($files as $file) {
            $file->isDir() ? @rmdir($file->getPathname()) : @unlink($file->getPathname());
        }

        @rmdir($directory);
    }
}

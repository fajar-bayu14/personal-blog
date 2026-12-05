<?php

declare(strict_types=1);

namespace App\Libraries;

use CodeIgniter\Database\BaseConnection;
use CodeIgniter\HTTP\Files\UploadedFile;
use InvalidArgumentException;
use RuntimeException;

final class MediaStorage
{
    public const MAX_BYTES     = 5 * 1024 * 1024;
    public const MAX_DIMENSION = 5000;
    public const MAX_PIXELS    = 25_000_000;
    public const FILENAME      = '/^[a-f0-9]{32}\.webp$/';

    private ?BaseConnection $db;
    private string $directory;

    public function __construct(?BaseConnection $db = null, ?string $directory = null)
    {
        $this->db        = $db;
        $this->directory = $directory ?? WRITEPATH . 'uploads/media';

        if (! is_dir($this->directory)
            && ! mkdir($this->directory, 0775, true)
            && ! is_dir($this->directory)) {
            throw new RuntimeException('Unable to create the media directory.');
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function store(UploadedFile $file, string $altText = ''): array
    {
        $this->validateUpload($file);

        $temporary = $file->getTempName();
        $info      = @getimagesize($temporary);

        if ($info === false || ! in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
            throw new InvalidArgumentException('The file must be a JPEG, PNG, or WebP image.');
        }

        [$width, $height] = $info;

        if ($width < 1 || $height < 1) {
            throw new InvalidArgumentException('The image has invalid dimensions.');
        }

        if ($width > self::MAX_DIMENSION || $height > self::MAX_DIMENSION || $width * $height > self::MAX_PIXELS) {
            throw new InvalidArgumentException('The image dimensions are too large.');
        }

        $bytes = @file_get_contents($temporary);
        $image = $bytes === false ? false : @imagecreatefromstring($bytes);

        if ($image === false) {
            throw new InvalidArgumentException('The file is not a readable image.');
        }

        imagepalettetotruecolor($image);
        imagealphablending($image, false);
        imagesavealpha($image, true);

        $filename    = bin2hex(random_bytes(16)) . '.webp';
        $destination = $this->directory . '/' . $filename;
        $partial     = $destination . '.part';

        if (! imagewebp($image, $partial, 82)) {
            imagedestroy($image);
            @unlink($partial);

            throw new RuntimeException('Unable to encode the image.');
        }

        imagedestroy($image);

        if (! @rename($partial, $destination)) {
            @unlink($partial);

            throw new RuntimeException('Unable to write the media file.');
        }

        @chmod($destination, 0644);

        $finalInfo = @getimagesize($destination);
        $size      = @filesize($destination);

        if ($finalInfo === false || $size === false) {
            @unlink($destination);

            throw new RuntimeException('Unable to read the stored media file.');
        }

        $now = date('Y-m-d H:i:s');
        $row = [
            'filename'      => $filename,
            'original_name' => $this->originalName($file),
            'mime_type'     => 'image/webp',
            'size_bytes'    => $size,
            'width'         => $finalInfo[0],
            'height'        => $finalInfo[1],
            'url_path'      => '/uploads/media/' . $filename,
            'alt_text'      => mb_substr(trim(preg_replace('/\s+/u', ' ', strip_tags($altText)) ?? ''), 0, 200),
            'created_at'    => $now,
            'updated_at'    => $now,
        ];

        if (! $this->db()->table('media')->insert($row)) {
            @unlink($destination);

            throw new RuntimeException('Unable to save the media record.');
        }

        $row['id'] = (int) $this->db()->insertID();

        return $row;
    }

    /**
     * @param array<string, mixed> $media
     */
    public function delete(array $media): void
    {
        $filename = (string) ($media['filename'] ?? '');
        $id       = (int) ($media['id'] ?? 0);

        if ($id > 0) {
            $this->db()->table('media')->where('id', $id)->delete();
        }

        if (! preg_match(self::FILENAME, $filename)) {
            log_message('warning', 'Media delete skipped: unsafe stored filename.');

            return;
        }

        $path = $this->directory . '/' . $filename;

        if (is_link($path)) {
            log_message('warning', 'Media delete skipped: symlink detected.');

            return;
        }

        $base = realpath($this->directory);
        $real = $base === false ? false : realpath($path);

        if ($base === false || $real === false) {
            return;
        }

        if (! str_starts_with($real, $base . DIRECTORY_SEPARATOR)) {
            log_message('warning', 'Media delete skipped: path escaped the media directory.');

            return;
        }

        if (is_file($real) && ! @unlink($real)) {
            log_message('warning', 'Media file could not be removed: ' . $filename);
        }
    }

    public function resolve(string $filename): ?string
    {
        if (! preg_match(self::FILENAME, $filename)) {
            return null;
        }

        $path = $this->directory . '/' . $filename;

        if (is_link($path)) {
            return null;
        }

        $base = realpath($this->directory);
        $real = $base === false ? false : realpath($path);

        if ($base === false || $real === false || ! str_starts_with($real, $base . DIRECTORY_SEPARATOR)) {
            return null;
        }

        return is_file($real) ? $real : null;
    }

    private function db(): BaseConnection
    {
        return $this->db ??= db_connect();
    }

    private function validateUpload(UploadedFile $file): void
    {
        if ($file->getError() !== UPLOAD_ERR_OK) {
            throw new InvalidArgumentException('The upload did not complete.');
        }

        $size = (int) $file->getSize();

        if ($size < 1 || $size > self::MAX_BYTES) {
            throw new InvalidArgumentException('The image must be between 1 byte and 5 MB.');
        }

        $temporary = $file->getTempName();

        if ($temporary === '' || ! is_file($temporary)) {
            throw new InvalidArgumentException('The uploaded file is not available.');
        }
    }

    private function originalName(UploadedFile $file): string
    {
        $name = basename($file->getClientName());
        $name = preg_replace('/[\x00-\x1F\x7F]/u', '', $name) ?? 'image';
        $name = mb_substr(trim($name), 0, 255);

        return $name === '' ? 'image.webp' : $name;
    }
}

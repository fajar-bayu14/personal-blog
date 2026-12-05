<?php

use App\Libraries\MediaStorage;
use CodeIgniter\HTTP\Files\UploadedFile;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class MediaStorageTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    private string $storageDirectory;
    private string $sourceDirectory;
    private MediaStorage $storage;

    protected function setUp(): void
    {
        parent::setUp();

        $suffix                 = bin2hex(random_bytes(4));
        $this->storageDirectory = sys_get_temp_dir() . '/media-store-' . $suffix;
        $this->sourceDirectory  = sys_get_temp_dir() . '/media-source-' . $suffix;

        mkdir($this->storageDirectory, 0775, true);
        mkdir($this->sourceDirectory, 0775, true);

        $this->storage = new MediaStorage($this->db, $this->storageDirectory);
    }

    protected function tearDown(): void
    {
        $this->removeDirectory($this->storageDirectory);
        $this->removeDirectory($this->sourceDirectory);

        parent::tearDown();
    }

    public function testStoresJpegAsWebpWithMetadata(): void
    {
        $media = $this->storage->store($this->imageFile('photo.jpg', 20, 10), 'Robot illustration');

        $this->assertFileExists($this->storageDirectory . '/' . $media['filename']);
        $this->assertMatchesRegularExpression(MediaStorage::FILENAME, $media['filename']);
        $this->assertSame('image/webp', $media['mime_type']);
        $this->assertSame(20, (int) $media['width']);
        $this->assertSame(10, (int) $media['height']);
        $this->assertSame('/uploads/media/' . $media['filename'], $media['url_path']);
        $this->assertSame('Robot illustration', $media['alt_text']);

        $info = getimagesize($this->storageDirectory . '/' . $media['filename']);
        $this->assertSame(IMAGETYPE_WEBP, $info[2]);

        $row = $this->db->table('media')->where('id', $media['id'])->get()->getRowArray();
        $this->assertNotNull($row);
    }

    public function testRejectsNonImageContent(): void
    {
        $path = $this->sourceDirectory . '/fake.jpg';
        file_put_contents($path, '<?php echo "not an image";');

        $file = new UploadedFile($path, 'fake.jpg', 'image/jpeg', filesize($path), UPLOAD_ERR_OK);

        $this->expectException(InvalidArgumentException::class);

        $this->storage->store($file);
    }

    public function testRejectsOversizedDimensions(): void
    {
        $this->expectException(InvalidArgumentException::class);

        $this->storage->store($this->imageFile('wide.png', MediaStorage::MAX_DIMENSION + 1, 1, 'png'));
    }

    public function testRejectsOversizedBytes(): void
    {
        $path = $this->sourceDirectory . '/large.jpg';
        file_put_contents($path, str_repeat('x', MediaStorage::MAX_BYTES + 1));

        $file = new UploadedFile($path, 'large.jpg', 'image/jpeg', MediaStorage::MAX_BYTES + 1, UPLOAD_ERR_OK);

        $this->expectException(InvalidArgumentException::class);

        $this->storage->store($file);
    }

    public function testDeleteRemovesFileAndRow(): void
    {
        $media = $this->storage->store($this->imageFile('delete.jpg'));

        $this->storage->delete($media);

        $this->assertFileDoesNotExist($this->storageDirectory . '/' . $media['filename']);
        $this->assertSame(0, $this->db->table('media')->countAllResults());
    }

    public function testResolveRejectsInvalidNames(): void
    {
        $this->assertNull($this->storage->resolve('../../etc/passwd'));
        $this->assertNull($this->storage->resolve('not-a-hash.webp'));
    }

    private function imageFile(string $name, int $width = 20, int $height = 10, string $type = 'jpeg'): UploadedFile
    {
        $path  = $this->sourceDirectory . '/' . $name;
        $image = imagecreatetruecolor($width, $height);

        if ($type === 'png') {
            imagepng($image, $path);
        } else {
            imagejpeg($image, $path, 80);
        }

        imagedestroy($image);

        return new UploadedFile($path, $name, $type === 'png' ? 'image/png' : 'image/jpeg', filesize($path), UPLOAD_ERR_OK);
    }

    private function removeDirectory(string $directory): void
    {
        if (! is_dir($directory)) {
            return;
        }

        foreach (scandir($directory) ?: [] as $entry) {
            if ($entry === '.' || $entry === '..') {
                continue;
            }

            $path = $directory . '/' . $entry;
            is_dir($path) ? $this->removeDirectory($path) : @unlink($path);
        }

        @rmdir($directory);
    }
}

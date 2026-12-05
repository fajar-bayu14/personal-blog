<?php

use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class MediaDeliveryTest extends CIUnitTestCase
{
    use FeatureTestTrait;

    private string $directory;
    private string $filename;

    protected function setUp(): void
    {
        parent::setUp();

        $this->directory = WRITEPATH . 'uploads/media';

        if (! is_dir($this->directory)) {
            mkdir($this->directory, 0775, true);
        }

        $this->filename = str_repeat('c', 32) . '.webp';
        $image          = imagecreatetruecolor(10, 10);
        imagewebp($image, $this->directory . '/' . $this->filename, 80);
        imagedestroy($image);
    }

    protected function tearDown(): void
    {
        @unlink($this->directory . '/' . $this->filename);

        parent::tearDown();
    }

    public function testServesWebpWithSafeHeaders(): void
    {
        $result = $this->get('api/v1/media/' . $this->filename);

        $result->assertStatus(200);
        $result->assertHeader('Content-Type', 'image/webp');
        $result->assertHeader('X-Content-Type-Options', 'nosniff');
        $this->assertStringContainsString('immutable', $result->response()->getHeaderLine('Cache-Control'));
    }

    public function testMissingFileReturns404(): void
    {
        $this->get('api/v1/media/' . str_repeat('d', 32) . '.webp')->assertStatus(404);
    }

    public function testWrongExtensionReturns404(): void
    {
        $this->get('api/v1/media/not-an-image.jpg')->assertStatus(404);
    }

    public function testTraversalDoesNotReachController(): void
    {
        $this->expectException(PageNotFoundException::class);

        $this->get('api/v1/media/..%2F..%2Fetc%2Fpasswd');
    }

    public function testSymlinkReturns404(): void
    {
        $name = str_repeat('e', 32) . '.webp';
        $path = $this->directory . '/' . $name;

        if (! @symlink('/etc/passwd', $path)) {
            $this->markTestSkipped('Symlinks are not available in this environment.');
        }

        try {
            $this->get('api/v1/media/' . $name)->assertStatus(404);
        } finally {
            @unlink($path);
        }
    }
}

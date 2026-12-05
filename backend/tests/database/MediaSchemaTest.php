<?php

use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class MediaSchemaTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testMediaTableHasExpectedColumns(): void
    {
        $fields = $this->db->getFieldNames($this->db->prefixTable('media'));

        foreach (['id', 'filename', 'original_name', 'mime_type', 'size_bytes', 'width', 'height', 'url_path', 'alt_text', 'created_at', 'updated_at'] as $column) {
            $this->assertContains($column, $fields);
        }
    }

    public function testDuplicateFilenameIsRejected(): void
    {
        $this->insertMedia('same.jpg');

        $this->expectException(DatabaseException::class);

        $this->insertMedia('same.jpg');
    }

    public function testDeletingMediaNullsPostReference(): void
    {
        $mediaId = $this->insertMedia('image.jpg');
        $postId  = $this->insertPost($mediaId);

        $this->db->table('media')->where('id', $mediaId)->delete();

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();

        $this->assertNull($post['featured_media_id']);
    }

    public function testMigrationsRollbackAndReapply(): void
    {
        $this->migrations->setNamespace('App');
        $this->migrations->regress(0, 'tests');
        $this->migrations->latest('tests');

        $this->assertTrue($this->db->tableExists($this->db->prefixTable('media'), false));

        $mediaId = $this->insertMedia('after-rollback.jpg');
        $this->assertGreaterThan(0, $mediaId);
    }

    private function insertMedia(string $filename): int
    {
        $this->db->table('media')->insert([
            'filename'      => $filename,
            'original_name' => $filename,
            'mime_type'     => 'image/jpeg',
            'size_bytes'    => 1024,
            'width'         => 16,
            'height'        => 9,
            'url_path'      => '/uploads/demo/' . $filename,
        ]);

        return (int) $this->db->insertID();
    }

    private function insertPost(int $mediaId): int
    {
        $this->db->table('posts')->insert([
            'title'             => 'Media post',
            'slug'              => 'media-post',
            'status'            => 'published',
            'featured_media_id' => $mediaId,
        ]);

        return (int) $this->db->insertID();
    }
}

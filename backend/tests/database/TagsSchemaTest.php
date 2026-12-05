<?php

use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class TagsSchemaTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testTagSlugIsUnique(): void
    {
        $this->db->table('tags')->insert(['name' => 'AI', 'slug' => 'ai']);

        $this->expectException(DatabaseException::class);

        $this->db->table('tags')->insert(['name' => 'Other AI', 'slug' => 'ai']);
    }

    public function testPostTagIsUniqueAndCascades(): void
    {
        $postId = $this->insertPost();
        $tagId  = $this->insertTag('ai');

        $this->db->table('post_tags')->insert(['post_id' => $postId, 'tag_id' => $tagId]);

        try {
            $this->db->table('post_tags')->insert(['post_id' => $postId, 'tag_id' => $tagId]);
            $this->fail('Duplicate post tag should be rejected.');
        } catch (DatabaseException) {
            // expected
        }

        $this->db->table('posts')->where('id', $postId)->delete();
        $this->assertSame(0, $this->db->table('post_tags')->countAllResults());
    }

    private function insertPost(): int
    {
        $this->db->table('posts')->insert([
            'title'  => 'Post',
            'slug'   => 'post-' . bin2hex(random_bytes(3)),
            'status' => 'draft',
        ]);

        return (int) $this->db->insertID();
    }

    private function insertTag(string $slug): int
    {
        $this->db->table('tags')->insert(['name' => ucfirst($slug), 'slug' => $slug]);

        return (int) $this->db->insertID();
    }
}

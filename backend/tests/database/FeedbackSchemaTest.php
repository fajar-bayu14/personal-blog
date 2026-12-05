<?php

use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class FeedbackSchemaTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testPostCountersExistWithDefaults(): void
    {
        $this->db->table('posts')->insert([
            'title'  => 'Post',
            'slug'   => 'post',
            'status' => 'draft',
        ]);

        $post = $this->db->table('posts')->where('slug', 'post')->get()->getRowArray();

        $this->assertSame(0, (int) $post['likes_count']);
        $this->assertSame(0, (int) $post['comments_count']);
    }

    public function testPostLikesAreUniqueAndCascade(): void
    {
        $postId = $this->insertPost();

        $this->db->table('post_likes')->insert([
            'post_id'      => $postId,
            'visitor_hash' => 'hash',
            'created_at'   => date('Y-m-d H:i:s'),
        ]);

        try {
            $this->db->table('post_likes')->insert([
                'post_id'      => $postId,
                'visitor_hash' => 'hash',
                'created_at'   => date('Y-m-d H:i:s'),
            ]);
            $this->fail('Duplicate like should be rejected.');
        } catch (DatabaseException) {
            // expected
        }

        $this->db->table('posts')->where('id', $postId)->delete();
        $this->assertSame(0, $this->db->table('post_likes')->countAllResults());
    }

    public function testCommentStatusConstraintAndCascade(): void
    {
        $postId = $this->insertPost();

        $this->db->table('comments')->insert([
            'post_id'         => $postId,
            'author_name'     => 'Reader',
            'content'         => 'Hello',
            'status'          => 'pending',
            'ip_hash'         => 'ip',
            'user_agent_hash' => 'ua',
        ]);

        try {
            $this->db->table('comments')->insert([
                'post_id'         => $postId,
                'author_name'     => 'Reader',
                'content'         => 'Bad status',
                'status'          => 'hidden',
                'ip_hash'         => 'ip',
                'user_agent_hash' => 'ua',
            ]);
            $this->fail('Invalid status should be rejected.');
        } catch (DatabaseException) {
            // expected
        }

        $this->db->table('posts')->where('id', $postId)->delete();
        $this->assertSame(0, $this->db->table('comments')->countAllResults());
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
}

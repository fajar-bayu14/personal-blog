<?php

use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PublicTagApiTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testTagsExposePublishedCounts(): void
    {
        $tagId = $this->insertTag('ai');
        $this->insertPost('published', 'published-one', $tagId);
        $this->insertPost('published', 'published-two', $tagId);
        $this->insertPost('draft', 'draft-one', $tagId);

        $body = json_decode($this->get('api/v1/tags')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame(2, $body['data'][0]['posts_count']);
    }

    public function testPostDetailIncludesTags(): void
    {
        $tagId = $this->insertTag('ai');
        $this->insertPost('published', 'tagged', $tagId);

        $body = json_decode($this->get('api/v1/posts/tagged')->getJSON(), true);

        $this->assertSame('ai', $body['data']['tags'][0]['slug']);
    }

    public function testTagFilterReturnsPublishedTaggedPosts(): void
    {
        $tagId = $this->insertTag('ai');
        $this->insertPost('published', 'tagged', $tagId);
        $this->insertPost('published', 'untagged', null);
        $this->insertPost('draft', 'draft-tagged', $tagId);

        $body = json_decode($this->get('api/v1/posts?tag=ai')->getJSON(), true);

        $this->assertCount(1, $body['data']);
        $this->assertSame('tagged', $body['data'][0]['slug']);
    }

    public function testUnknownTagReturnsEmptyPage(): void
    {
        $body = json_decode($this->get('api/v1/posts?tag=missing')->getJSON(), true);

        $this->assertSame([], $body['data']);
        $this->assertSame(0, $body['meta']['total']);
    }

    private function insertTag(string $slug): int
    {
        $this->db->table('tags')->insert(['name' => ucfirst($slug), 'slug' => $slug]);

        return (int) $this->db->insertID();
    }

    private function insertPost(string $status, string $slug, ?int $tagId): void
    {
        $this->db->table('posts')->insert([
            'title'        => ucfirst($slug),
            'slug'         => $slug,
            'status'       => $status,
            'published_at' => $status === 'published' ? date('Y-m-d H:i:s') : null,
        ]);
        $postId = (int) $this->db->insertID();

        if ($tagId !== null) {
            $this->db->table('post_tags')->insert(['post_id' => $postId, 'tag_id' => $tagId]);
        }
    }
}

<?php

use App\Libraries\JwtService;
use App\Libraries\PostSearch;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class PostSearchTest extends CIUnitTestCase
{
    use DatabaseTestTrait;
    use FeatureTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    protected function setUp(): void
    {
        parent::setUp();

        $_ENV['JWT_SECRET']      = str_repeat('a', 40);
        $_ENV['JWT_ISSUER']      = 'test-issuer';
        $_ENV['JWT_AUDIENCE']    = 'test-audience';
        $_ENV['JWT_ACCESS_TTL']  = '900';
        $_ENV['JWT_REFRESH_TTL'] = '604800';
    }

    public function testTriggersSyncInsertUpdateAndDelete(): void
    {
        $id = $this->insertPost('published', 'alpha unique', 'alpha-post');

        $this->assertContains($id, (new PostSearch())->ids('alpha'));

        $this->db->table('posts')->where('id', $id)->update(['title' => 'beta unique']);

        $this->assertNotContains($id, (new PostSearch())->ids('alpha'));
        $this->assertContains($id, (new PostSearch())->ids('beta'));

        $this->db->table('posts')->where('id', $id)->delete();

        $this->assertNotContains($id, (new PostSearch())->ids('beta'));
    }

    public function testRebuildBackfillsUnindexedRows(): void
    {
        $id   = $this->insertPost('published', 'backfill word', 'backfill-post');
        $post = $this->db->table('posts')->where('id', $id)->get()->getRowArray();
        $fts  = $this->db->prefixTable('posts_fts');

        $this->db->query(
            "INSERT INTO {$fts}({$fts}, rowid, title, excerpt, content_md) VALUES ('delete', ?, ?, ?, ?)",
            [$id, $post['title'], $post['excerpt'], $post['content_md']],
        );

        $this->assertSame([], (new PostSearch())->ids('backfill'));

        $this->db->query("INSERT INTO {$fts}({$fts}) VALUES ('rebuild')");

        $this->assertContains($id, (new PostSearch())->ids('backfill'));
    }

    public function testPunctuationAndOperatorsDoNotError(): void
    {
        $this->assertSame([], (new PostSearch())->ids('foo OR bar* "'));
        $this->assertSame([], (new PostSearch())->ids('!!!'));
    }

    public function testPublicSearchMatchesTitleExcerptAndContent(): void
    {
        $this->insertPost('published', 'NeedleTitle word', 'title-post');
        $this->insertPost('published', 'Other', 'excerpt-post', ['excerpt' => 'NeedleExcerpt here']);
        $this->insertPost('published', 'Other', 'content-post', ['content_md' => 'Body NeedleContent here']);

        foreach (['needletitle' => 'title-post', 'needleexcerpt' => 'excerpt-post', 'needlecontent' => 'content-post'] as $term => $slug) {
            $body = json_decode($this->get('api/v1/posts?q=' . $term)->getJSON(), true);
            $this->assertSame([$slug], array_column($body['data'], 'slug'), $term);
        }
    }

    public function testPublicSearchExcludesDraftsAndCombinesFilters(): void
    {
        $category = $this->insertCategory('filters', 'Filters');
        $tag      = $this->insertTag('needle');
        $match    = $this->insertPost('published', 'Filter Needle', 'filter-match', [
            'category_id' => $category,
        ]);
        $this->db->table('post_tags')->insert(['post_id' => $match, 'tag_id' => $tag]);
        $this->insertPost('published', 'Filter Needle Other', 'filter-other');
        $this->insertPost('draft', 'Filter Needle Draft', 'filter-draft');

        $body = json_decode($this->get('api/v1/posts?q=filter&category=filters&tag=needle')->getJSON(), true);

        $this->assertSame(['filter-match'], array_column($body['data'], 'slug'));
    }

    public function testAdminSearchFindsDrafts(): void
    {
        $this->insertPost('draft', 'Draft Secret', 'draft-secret');
        $this->insertPost('published', 'Published Secret', 'published-secret');

        $body = json_decode(
            $this->withHeaders(['Authorization' => 'Bearer ' . $this->token()])
                ->get('api/v1/admin/posts?q=draft')
                ->getJSON(),
            true,
        );

        $this->assertSame(['draft-secret'], array_column($body['data'], 'slug'));
    }

    private function insertPost(string $status, string $title, string $slug, array $overrides = []): int
    {
        $this->db->table('posts')->insert(array_merge([
            'title'        => $title,
            'slug'         => $slug,
            'status'       => $status,
            'published_at' => $status === 'published' ? date('Y-m-d H:i:s') : null,
        ], $overrides));

        return (int) $this->db->insertID();
    }

    private function insertCategory(string $slug, string $name): int
    {
        $this->db->table('categories')->insert(['slug' => $slug, 'name' => $name]);

        return (int) $this->db->insertID();
    }

    private function insertTag(string $slug): int
    {
        $this->db->table('tags')->insert(['slug' => $slug, 'name' => ucfirst($slug)]);

        return (int) $this->db->insertID();
    }

    private function token(): string
    {
        return (new JwtService(str_repeat('a', 40), 'test-issuer', 'test-audience', 900))
            ->issueAccessToken(['id' => 1, 'email' => 'admin@example.com']);
    }
}

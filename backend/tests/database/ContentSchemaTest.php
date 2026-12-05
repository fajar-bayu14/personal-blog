<?php

use App\Models\PostModel;
use CodeIgniter\Database\Exceptions\DatabaseException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class ContentSchemaTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    public function testCategoriesTableHasExpectedColumns(): void
    {
        $fields = $this->db->getFieldNames($this->db->prefixTable('categories'));

        foreach (['id', 'name', 'slug', 'description', 'created_at', 'updated_at'] as $column) {
            $this->assertContains($column, $fields);
        }
    }

    public function testDuplicateCategorySlugIsRejected(): void
    {
        $this->insertCategory('news');

        $this->expectException(DatabaseException::class);

        $this->insertCategory('news', 'Another name');
    }

    public function testPostsTableHasExpectedColumns(): void
    {
        $fields = $this->db->getFieldNames($this->db->prefixTable('posts'));

        foreach (['id', 'category_id', 'title', 'slug', 'status', 'views_count', 'published_at'] as $column) {
            $this->assertContains($column, $fields);
        }
    }

    public function testInvalidPostStatusIsRejected(): void
    {
        $this->expectException(DatabaseException::class);

        $this->insertPost(['status' => 'archived']);
    }

    public function testDuplicatePostSlugIsRejected(): void
    {
        $this->insertPost(['slug' => 'hello']);

        $this->expectException(DatabaseException::class);

        $this->insertPost(['slug' => 'hello', 'title' => 'Another post']);
    }

    public function testDeletingCategoryNullsPostReference(): void
    {
        $categoryId = $this->insertCategory('news');
        $postId     = $this->insertPost(['category_id' => $categoryId]);

        $this->db->table('categories')->where('id', $categoryId)->delete();

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();

        $this->assertNull($post['category_id']);
    }

    public function testFeedAndCategoryIndexesExist(): void
    {
        $indexes = $this->db->query('PRAGMA index_list(' . $this->db->prefixTable('posts') . ')')->getResultArray();
        $names   = array_column($indexes, 'name');

        $this->assertContains('idx_posts_status_published', $names);
        $this->assertContains('idx_posts_category_status_published', $names);
    }

    public function testViewCounterIncrementsAtomically(): void
    {
        $postId = $this->insertPost();
        $model  = new PostModel();

        $model->incrementViews($postId);
        $model->incrementViews($postId);

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();

        $this->assertSame(2, (int) $post['views_count']);
    }

    public function testViewsCountCannotBeMassAssigned(): void
    {
        $postId = (new PostModel())->insert([
            'title'       => 'Counter test',
            'slug'        => 'counter-test',
            'views_count' => 999,
        ]);

        $post = $this->db->table('posts')->where('id', $postId)->get()->getRowArray();

        $this->assertSame(0, (int) $post['views_count']);
    }

    private function insertCategory(string $slug, string $name = 'News'): int
    {
        $this->db->table('categories')->insert([
            'name' => $name,
            'slug' => $slug,
        ]);

        return (int) $this->db->insertID();
    }

    /**
     * @param array<string, mixed> $overrides
     */
    private function insertPost(array $overrides = []): int
    {
        $this->db->table('posts')->insert(array_merge([
            'title'  => 'Hello',
            'slug'   => 'hello',
            'status' => 'draft',
        ], $overrides));

        return (int) $this->db->insertID();
    }
}

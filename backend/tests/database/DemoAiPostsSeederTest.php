<?php

use App\Database\Seeds\DemoAiPostsSeeder;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\DatabaseTestTrait;

/**
 * @internal
 */
final class DemoAiPostsSeederTest extends CIUnitTestCase
{
    use DatabaseTestTrait;

    protected $migrate     = true;
    protected $migrateOnce = false;
    protected $refresh     = true;
    protected $namespace   = 'App';

    /**
     * @var list<string>
     */
    private array $createdFiles = [];

    protected function setUp(): void
    {
        parent::setUp();

        $directory = FCPATH . 'uploads/demo';

        if (! is_dir($directory)) {
            mkdir($directory, 0775, true);
        }

        foreach (array_keys(DemoAiPostsSeeder::IMAGES) as $filename) {
            $path = $directory . '/' . $filename;

            if (! is_file($path)) {
                $image = imagecreatetruecolor(4, 3);
                imagejpeg($image, $path, 80);
                imagedestroy($image);
                $this->createdFiles[] = $path;
            }
        }
    }

    protected function tearDown(): void
    {
        foreach ($this->createdFiles as $file) {
            @unlink($file);
        }

        parent::tearDown();
    }

    public function testSeedsAiContentAndMediaWithoutTouchingOtherRows(): void
    {
        $this->db->table('categories')->insert(['name' => 'Other', 'slug' => 'other']);
        $otherCategory = (int) $this->db->insertID();
        $this->db->table('posts')->insert([
            'category_id' => $otherCategory,
            'title'       => 'Unrelated',
            'slug'        => 'unrelated',
            'status'      => 'published',
        ]);

        $this->seed('DemoAiPostsSeeder');

        $category = $this->db->table('categories')->where('slug', 'ai')->get()->getRowArray();
        $this->assertNotNull($category);

        $posts = $this->db->table('posts')->where('category_id', $category['id'])->get()->getResultArray();
        $this->assertCount(5, $posts);

        foreach ($posts as $post) {
            $this->assertSame('published', $post['status']);
            $this->assertNotNull($post['featured_media_id']);
            $this->assertStringContainsString('/uploads/demo/', $post['og_image_url']);
            $this->assertGreaterThan(0, (int) $post['reading_time_min']);
            $this->assertGreaterThan(0, (int) $post['views_count']);
        }

        $this->assertCount(5, $this->db->table('media')->get()->getResultArray());
        $this->assertSame(1, $this->db->table('posts')->where('slug', 'unrelated')->countAllResults());
        $this->assertSame(1, $this->db->table('categories')->where('slug', 'other')->countAllResults());

        foreach (array_keys(DemoAiPostsSeeder::IMAGES) as $filename) {
            $this->assertFileExists(FCPATH . 'uploads/demo/' . $filename);
        }
    }

    public function testSecondRunDoesNotDuplicateOrRedownload(): void
    {
        $this->seed('DemoAiPostsSeeder');

        $firstImage = FCPATH . 'uploads/demo/' . array_key_first(DemoAiPostsSeeder::IMAGES);
        clearstatcache(true, $firstImage);
        $mtime = filemtime($firstImage);

        $this->seed('DemoAiPostsSeeder');

        clearstatcache(true, $firstImage);

        $this->assertSame($mtime, filemtime($firstImage));
        $this->assertSame(1, $this->db->table('categories')->where('slug', 'ai')->countAllResults());
        $this->assertCount(5, $this->db->table('media')->get()->getResultArray());

        $category = $this->db->table('categories')->where('slug', 'ai')->get()->getRowArray();
        $this->assertSame(5, $this->db->table('posts')->where('category_id', $category['id'])->countAllResults());
    }
}

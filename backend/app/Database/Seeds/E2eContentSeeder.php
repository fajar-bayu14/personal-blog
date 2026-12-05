<?php

declare(strict_types=1);

namespace App\Database\Seeds;

use App\Libraries\SettingsService;
use CodeIgniter\Database\Seeder;

class E2eContentSeeder extends Seeder
{
    public function run()
    {
        $now = date('Y-m-d H:i:s');

        (new SettingsService($this->db))->update([
            'site_name'        => 'E2E Blog',
            'site_description' => 'E2E blog description for metadata checks.',
            'default_og_image' => 'https://example.com/e2e-og.png',
            'author_name'      => 'E2E Author',
        ]);

        $this->db->table('users')->insert([
            'name'          => 'E2E Admin',
            'email'         => 'e2e@example.com',
            'password_hash' => password_hash('E2e-Password-2026!', PASSWORD_ARGON2ID),
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);

        $this->db->table('categories')->insert([
            'name'       => 'E2E Category',
            'slug'       => 'e2e-category',
            'created_at' => $now,
            'updated_at' => $now,
        ]);
        $categoryId = (int) $this->db->insertID();

        $this->db->table('posts')->insert([
            'category_id'      => $categoryId,
            'title'            => 'E2E Seeded Article',
            'slug'             => 'e2e-seeded-article',
            'excerpt'          => 'Seeded article for end-to-end checks.',
            'content_md'       => "## E2E Seeded Content\n\nThis article proves the public reading flow works.",
            'status'           => 'published',
            'reading_time_min' => 1,
            'published_at'     => $now,
            'created_at'       => $now,
            'updated_at'       => $now,
        ]);
        $postId = (int) $this->db->insertID();

        $this->db->table('tags')->insert([
            'name'       => 'E2E Tag',
            'slug'       => 'e2e-tag',
            'created_at' => $now,
            'updated_at' => $now,
        ]);
        $tagId = (int) $this->db->insertID();

        $this->db->table('post_tags')->insert([
            'post_id'    => $postId,
            'tag_id'     => $tagId,
            'created_at' => $now,
        ]);
    }
}

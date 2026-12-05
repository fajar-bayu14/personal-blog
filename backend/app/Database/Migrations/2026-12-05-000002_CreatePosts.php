<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreatePosts extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => [
                'type'           => 'INTEGER',
                'auto_increment' => true,
            ],
            'category_id' => [
                'type' => 'INTEGER',
                'null' => true,
            ],
            'title' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'slug' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'excerpt' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'content_md' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'status' => [
                'type'       => 'TEXT',
                'constraint' => "'draft','published'",
                'default'    => 'draft',
                'null'       => false,
            ],
            'is_featured' => [
                'type'    => 'BOOLEAN',
                'default' => 0,
                'null'    => false,
            ],
            'reading_time_min' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
            'views_count' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
            'meta_title' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'meta_description' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'canonical_url' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'og_image_url' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'noindex' => [
                'type'    => 'BOOLEAN',
                'default' => 0,
                'null'    => false,
            ],
            'published_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
            'created_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
            'updated_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
        ]);

        $this->forge->addKey('slug', false, true);
        $this->forge->addKey(['status', 'published_at'], false, false, 'idx_posts_status_published');
        $this->forge->addKey(['category_id', 'status', 'published_at'], false, false, 'idx_posts_category_status_published');
        $this->forge->addForeignKey('category_id', 'categories', 'id', 'CASCADE', 'SET NULL');
        $this->forge->createTable('posts', true);
    }

    public function down()
    {
        $this->forge->dropTable('posts', true);
    }
}

<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreatePostLikes extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => [
                'type'           => 'INTEGER',
                'auto_increment' => true,
            ],
            'post_id' => [
                'type' => 'INTEGER',
                'null' => false,
            ],
            'visitor_hash' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'created_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
        ]);

        $this->forge->addKey(['post_id', 'visitor_hash'], false, true, 'uniq_post_like');
        $this->forge->addForeignKey('post_id', 'posts', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('post_likes', true);
    }

    public function down()
    {
        $this->forge->dropTable('post_likes', true);
    }
}

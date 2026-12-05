<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateComments extends Migration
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
            'author_name' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'author_email' => [
                'type' => 'TEXT',
                'null' => true,
            ],
            'content' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'status' => [
                'type'       => 'TEXT',
                'constraint' => "'pending','approved','spam'",
                'default'    => 'pending',
                'null'       => false,
            ],
            'ip_hash' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'user_agent_hash' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'created_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
            'approved_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
            'updated_at' => [
                'type' => 'DATETIME',
                'null' => true,
            ],
        ]);

        $this->forge->addKey(['post_id', 'status', 'created_at'], false, false, 'idx_comments_post_status_created');
        $this->forge->addKey(['status', 'created_at'], false, false, 'idx_comments_status_created');
        $this->forge->addForeignKey('post_id', 'posts', 'id', 'CASCADE', 'CASCADE');
        $this->forge->createTable('comments', true);
    }

    public function down()
    {
        $this->forge->dropTable('comments', true);
    }
}

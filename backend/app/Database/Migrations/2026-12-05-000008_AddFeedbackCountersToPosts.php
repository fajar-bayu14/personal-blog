<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class AddFeedbackCountersToPosts extends Migration
{
    public function up()
    {
        $this->forge->addColumn('posts', [
            'likes_count' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
            'comments_count' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
        ]);
    }

    public function down()
    {
        $prefix = $this->db->getPrefix();
        $posts  = $prefix . 'posts';

        $this->db->setPrefix('');

        try {
            // shortcut: CI4 4.7 SQLite Table reads fields without the DB prefix; revisit when upgrading.
            $this->forge->dropColumn($posts, 'likes_count,comments_count');
        } finally {
            $this->db->setPrefix($prefix);
            $this->db->resetDataCache();
        }
    }
}

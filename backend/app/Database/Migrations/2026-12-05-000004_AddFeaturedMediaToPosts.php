<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class AddFeaturedMediaToPosts extends Migration
{
    public function up()
    {
        $prefix = $this->db->getPrefix();
        $posts  = $prefix . 'posts';
        $media  = $prefix . 'media';

        $this->forge->addColumn('posts', [
            'featured_media_id' => [
                'type' => 'INTEGER',
                'null' => true,
            ],
        ]);

        $this->db->query(
            'CREATE INDEX IF NOT EXISTS ' . $prefix . 'idx_posts_featured_media ON ' . $posts . ' (featured_media_id)',
        );

        // SQLite cannot add a foreign key to an existing table, and CI4's table rebuild drops FK actions.
        $this->db->query(
            'CREATE TRIGGER IF NOT EXISTS ' . $prefix . 'media_set_null '
            . 'AFTER DELETE ON ' . $media . ' BEGIN '
            . 'UPDATE ' . $posts . ' SET featured_media_id = NULL WHERE featured_media_id = OLD.id; '
            . 'END',
        );
    }

    public function down()
    {
        $prefix = $this->db->getPrefix();
        $posts  = $prefix . 'posts';

        $this->db->query('DROP TRIGGER IF EXISTS ' . $prefix . 'media_set_null');
        $this->db->query('DROP INDEX IF EXISTS ' . $prefix . 'idx_posts_featured_media');

        $this->db->setPrefix('');

        try {
            // shortcut: CI4 4.7 SQLite Table reads fields without the DB prefix; revisit when upgrading.
            $this->forge->dropColumn($posts, 'featured_media_id');
        } finally {
            $this->db->setPrefix($prefix);
            $this->db->resetDataCache();
        }
    }
}

<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class AddPostTagIndex extends Migration
{
    public function up()
    {
        $db = db_connect();

        $db->query(
            'CREATE INDEX IF NOT EXISTS idx_post_tags_tag_id ON '
            . $db->prefixTable('post_tags') . ' (tag_id)',
        );
    }

    public function down()
    {
        $db = db_connect();

        $db->query('DROP INDEX IF EXISTS idx_post_tags_tag_id');
    }
}

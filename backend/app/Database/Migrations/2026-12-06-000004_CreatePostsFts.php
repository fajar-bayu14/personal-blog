<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreatePostsFts extends Migration
{
    public function up()
    {
        $db     = db_connect();
        $prefix = $db->DBPrefix;
        $posts  = $db->prefixTable('posts');
        $fts    = $db->prefixTable('posts_fts');

        $db->query(
            "CREATE VIRTUAL TABLE {$fts} USING fts5("
            . 'title, excerpt, content_md, '
            . "content='{$posts}', content_rowid='id')",
        );

        $db->query(
            "INSERT INTO {$fts}(rowid, title, excerpt, content_md) "
            . "SELECT id, title, excerpt, content_md FROM {$posts}",
        );

        $db->query(
            "CREATE TRIGGER {$prefix}posts_fts_ai AFTER INSERT ON {$posts} BEGIN "
            . "INSERT INTO {$fts}(rowid, title, excerpt, content_md) "
            . 'VALUES (new.id, new.title, new.excerpt, new.content_md); END',
        );

        $db->query(
            "CREATE TRIGGER {$prefix}posts_fts_ad AFTER DELETE ON {$posts} BEGIN "
            . "INSERT INTO {$fts}({$fts}, rowid, title, excerpt, content_md) "
            . "VALUES ('delete', old.id, old.title, old.excerpt, old.content_md); END",
        );

        $db->query(
            "CREATE TRIGGER {$prefix}posts_fts_au AFTER UPDATE ON {$posts} BEGIN "
            . "INSERT INTO {$fts}({$fts}, rowid, title, excerpt, content_md) "
            . "VALUES ('delete', old.id, old.title, old.excerpt, old.content_md); "
            . "INSERT INTO {$fts}(rowid, title, excerpt, content_md) "
            . 'VALUES (new.id, new.title, new.excerpt, new.content_md); END',
        );
    }

    public function down()
    {
        $db     = db_connect();
        $prefix = $db->DBPrefix;

        $db->query("DROP TRIGGER IF EXISTS {$prefix}posts_fts_ai");
        $db->query("DROP TRIGGER IF EXISTS {$prefix}posts_fts_ad");
        $db->query("DROP TRIGGER IF EXISTS {$prefix}posts_fts_au");
        $db->query('DROP TABLE IF EXISTS ' . $db->prefixTable('posts_fts'));
    }
}

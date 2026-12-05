<?php

declare(strict_types=1);

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateMedia extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => [
                'type'           => 'INTEGER',
                'auto_increment' => true,
            ],
            'filename' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'original_name' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'mime_type' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'size_bytes' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
            'width' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
            'height' => [
                'type'    => 'INTEGER',
                'default' => 0,
                'null'    => false,
            ],
            'url_path' => [
                'type' => 'TEXT',
                'null' => false,
            ],
            'alt_text' => [
                'type' => 'TEXT',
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

        $this->forge->addKey('filename', false, true);
        $this->forge->createTable('media', true);
    }

    public function down()
    {
        $this->forge->dropTable('media', true);
    }
}

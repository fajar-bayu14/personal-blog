<?php

declare(strict_types=1);

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use RuntimeException;

class AdminUserSeeder extends Seeder
{
    public function run()
    {
        $email    = strtolower(trim((string) env('ADMIN_EMAIL', '')));
        $password = (string) env('ADMIN_PASSWORD', '');
        $name     = trim((string) env('ADMIN_NAME', 'Admin')) ?: 'Admin';

        if ($email === '' || $password === '') {
            throw new RuntimeException('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env before seeding the admin user.');
        }

        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new RuntimeException('ADMIN_EMAIL is not a valid email address.');
        }

        $now = date('Y-m-d H:i:s');
        $row = $this->db->table('users')->where('email', $email)->get()->getRowArray();

        if ($row !== null) {
            // Keep the existing password; a rerun only refreshes the display name.
            $this->db->table('users')->where('id', $row['id'])->update([
                'name'       => $name,
                'updated_at' => $now,
            ]);

            return;
        }

        $this->db->table('users')->insert([
            'name'          => $name,
            'email'         => $email,
            'password_hash' => password_hash($password, PASSWORD_ARGON2ID),
            'bio'           => null,
            'avatar_url'    => null,
            'created_at'    => $now,
            'updated_at'    => $now,
        ]);
    }
}

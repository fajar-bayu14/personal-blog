<?php

declare(strict_types=1);

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;

class AdminPassword extends BaseCommand
{
    protected $group       = 'App';
    protected $name        = 'admin:password';
    protected $description = 'Rotate an admin password safely.';
    protected $usage       = 'admin:password <email> [new-password]';

    public function run(array $params)
    {
        $email    = strtolower(trim((string) ($params[0] ?? '')));
        $password = (string) ($params[1] ?? '');

        if ($email === '') {
            CLI::error('Email is required.');

            return 1;
        }

        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            CLI::error('Email is invalid.');

            return 1;
        }

        if ($password === '') {
            $password = CLI::prompt('New password (input is visible)');
        }

        if (strlen($password) < 12) {
            CLI::error('Password must be at least 12 characters.');

            return 1;
        }

        $db   = db_connect();
        $user = $db->table('users')->where('email', $email)->get()->getRowArray();

        if ($user === null) {
            CLI::error('Admin user not found.');

            return 1;
        }

        $db->table('users')->where('id', $user['id'])->update([
            'password_hash' => password_hash($password, PASSWORD_ARGON2ID),
            'updated_at'    => date('Y-m-d H:i:s'),
        ]);

        CLI::write('Admin password updated for ' . $email . '.', 'green');

        return 0;
    }
}

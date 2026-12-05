<?php

declare(strict_types=1);

namespace App\Commands;

use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\App;
use Config\Cors;

class SecurityCheck extends BaseCommand
{
    protected $group       = 'App';
    protected $name        = 'security:check';
    protected $description = 'Check production security configuration without printing secrets.';
    protected $usage       = 'security:check';

    public function run(array $params)
    {
        $issues   = [];
        $warnings = [];
        $jwt      = (string) env('JWT_SECRET', '');
        $feedback = (string) env('FEEDBACK_SECRET', '') ?: $jwt;
        $admin    = strtolower(trim((string) env('ADMIN_EMAIL', '')));
        $password = (string) env('ADMIN_PASSWORD', '');
        $app      = config(App::class);
        $cors     = config(Cors::class);

        if (ENVIRONMENT !== 'production') {
            $issues[] = 'CI_ENVIRONMENT is not production.';
        }

        if (strlen($jwt) < 32) {
            $issues[] = 'JWT_SECRET is missing or shorter than 32 characters.';
        }

        if (strlen($feedback) < 32) {
            $issues[] = 'FEEDBACK_SECRET is missing or shorter than 32 characters.';
        }

        if ($admin === '' || in_array($admin, ['admin@myblog.dev', 'admin@example.com'], true)) {
            $issues[] = 'ADMIN_EMAIL is empty or a known default.';
        }

        if (strlen($password) < 12 || in_array($password, ['change-me', 'admin12345!', 'password'], true)) {
            $issues[] = 'ADMIN_PASSWORD is weak or a known default.';
        }

        if ($app->proxyIPs === []) {
            $warnings[] = 'TRUSTED_PROXIES is empty; rate limits/dedup may see the proxy IP.';
        }

        if ($app->forceGlobalSecureRequests === false) {
            $issues[] = 'app.forceGlobalSecureRequests is false.';
        }

        if (str_contains((string) $app->baseURL, 'localhost')) {
            $issues[] = 'app.baseURL still points to localhost.';
        }

        foreach ($cors->default['allowedOrigins'] as $origin) {
            if (str_contains((string) $origin, 'localhost')) {
                $issues[] = 'CORS still contains a localhost origin.';
                break;
            }
        }

        foreach ($issues as $issue) {
            CLI::write('[FAIL] ' . $issue, 'red');
        }

        foreach ($warnings as $warning) {
            CLI::write('[WARN] ' . $warning, 'yellow');
        }

        if ($issues === []) {
            CLI::write('Security preflight passed.', 'green');
        }

        return $issues === [] ? 0 : 1;
    }
}

<?php

declare(strict_types=1);

namespace App\Libraries;

use CodeIgniter\Database\BaseConnection;
use RuntimeException;

final class SlugService
{
    private ?BaseConnection $db;

    public function __construct(?BaseConnection $db = null)
    {
        $this->db = $db;
    }

    public function unique(string $table, string $source, string $fallback = 'item'): string
    {
        $base = $this->slugify($source);

        if ($base === '') {
            $base = $fallback;
        }

        $slug = $base;
        $next = 2;

        while ($this->exists($table, $slug)) {
            $slug = $base . '-' . $next;
            $next++;

            if ($next > 1000) {
                throw new RuntimeException('Unable to generate a unique slug.');
            }
        }

        return $slug;
    }

    public function slugify(string $value): string
    {
        return substr(
            trim(
                preg_replace(
                    '/[\s-]+/',
                    '-',
                    preg_replace('/[^a-z0-9\s-]/', ' ', mb_strtolower(
                        preg_replace('/[\x{0300}-\x{036F}]/u', '', $this->normalize($value)),
                    )),
                ),
                '-',
            ),
            0,
            80,
        );
    }

    private function normalize(string $value): string
    {
        if (class_exists(\Normalizer::class)) {
            $normalized = \Normalizer::normalize($value, \Normalizer::FORM_D);

            if (is_string($normalized)) {
                return $normalized;
            }
        }

        return $value;
    }

    private function exists(string $table, string $slug): bool
    {
        return $this->db()->table($table)->where('slug', $slug)->countAllResults() > 0;
    }

    private function db(): BaseConnection
    {
        return $this->db ??= db_connect();
    }
}

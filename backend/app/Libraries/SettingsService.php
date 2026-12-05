<?php

declare(strict_types=1);

namespace App\Libraries;

use CodeIgniter\Database\BaseConnection;

final class SettingsService
{
    /**
     * @var array<string, string|null>
     */
    public const DEFAULTS = [
        'site_name'        => "EAST BLOG'S",
        'site_tagline'     => 'Catatan teknis mendalam seputar software engineering.',
        'site_description' => 'Personal tech blog and headless CMS.',
        'default_og_image' => null,
        'author_name'      => '',
        'author_bio'       => '',
        'author_avatar'    => null,
        'author_email'     => null,
        'author_contact'   => null,
        'social_github'    => null,
        'social_twitter'   => null,
        'social_linkedin'  => null,
    ];

    /**
     * @var list<string>
     */
    public const KEYS = [
        'site_name',
        'site_tagline',
        'site_description',
        'default_og_image',
        'author_name',
        'author_bio',
        'author_avatar',
        'author_email',
        'author_contact',
        'social_github',
        'social_twitter',
        'social_linkedin',
    ];

    private ?BaseConnection $db;

    public function __construct(?BaseConnection $db = null)
    {
        $this->db = $db;
    }

    /**
     * @return array<string, string|null>
     */
    public function publicSettings(): array
    {
        $settings = self::DEFAULTS;
        $rows     = $this->db()->table('settings')->get()->getResultArray();

        foreach ($rows as $row) {
            $key = (string) $row['key'];

            if (! array_key_exists($key, self::DEFAULTS)) {
                continue;
            }

            if ($row['value'] !== null && trim((string) $row['value']) !== '') {
                $settings[$key] = (string) $row['value'];
            }
        }

        return $settings;
    }

    /**
     * @param array<string, mixed> $input
     *
     * @return array<string, string|null>
     */
    public function update(array $input): array
    {
        $now = date('Y-m-d H:i:s');

        foreach (self::KEYS as $key) {
            if (! array_key_exists($key, $input)) {
                continue;
            }

            $value = $input[$key];

            if ($value !== null) {
                $value = trim((string) $value);
                $value = $value === '' ? null : $value;
            }

            $row = $this->db()->table('settings')->where('key', $key)->get()->getRowArray();

            if ($row === null) {
                $this->db()->table('settings')->insert([
                    'key'        => $key,
                    'value'      => $value,
                    'updated_at' => $now,
                ]);
            } else {
                $this->db()->table('settings')->where('key', $key)->update([
                    'value'      => $value,
                    'updated_at' => $now,
                ]);
            }
        }

        return $this->publicSettings();
    }

    private function db(): BaseConnection
    {
        return $this->db ??= db_connect();
    }
}

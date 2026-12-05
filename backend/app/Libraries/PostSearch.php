<?php

declare(strict_types=1);

namespace App\Libraries;

final class PostSearch
{
    /**
     * @return list<int>
     */
    public function ids(string $query): array
    {
        $tokens = $this->tokens($query);

        if ($tokens === []) {
            return [];
        }

        $match = implode(' AND ', array_map(
            static fn (string $token): string => '"' . str_replace('"', '""', $token) . '"',
            $tokens,
        ));

        $db    = db_connect();
        $table = $db->prefixTable('posts_fts');
        $rows  = $db->query(
            "SELECT rowid FROM {$table} WHERE {$table} MATCH ?",
            [$match],
        )->getResultArray();

        return array_map(static fn (array $row): int => (int) $row['rowid'], $rows);
    }

    /**
     * @return list<string>
     */
    private function tokens(string $query): array
    {
        $query = mb_substr(trim($query), 0, 100);
        $parts = preg_split('/[^\p{L}\p{N}]+/u', $query, -1, PREG_SPLIT_NO_EMPTY);

        return array_slice($parts === false ? [] : $parts, 0, 10);
    }
}

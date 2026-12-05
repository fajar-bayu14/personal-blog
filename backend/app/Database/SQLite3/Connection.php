<?php

declare(strict_types=1);

namespace App\Database\SQLite3;

use CodeIgniter\Database\SQLite3\Connection as BaseConnection;

/**
 * SQLite3 connection that applies the project pragmas on every connect.
 */
class Connection extends BaseConnection
{
    /**
     * @var list<string>
     */
    private const PRAGMAS = [
        'PRAGMA journal_mode = WAL',
        'PRAGMA synchronous = NORMAL',
        'PRAGMA foreign_keys = ON',
        'PRAGMA busy_timeout = 5000',
        'PRAGMA temp_store = MEMORY',
        'PRAGMA cache_size = -20000',
    ];

    /**
     * Keeps the parent's SQLite3 driver name so driver-specific framework checks work.
     *
     * @param array<string, mixed> $params
     */
    public function __construct(array $params)
    {
        unset($params['DBDriver']);

        parent::__construct($params);
    }

    public function initialize(): void
    {
        parent::initialize();

        if (! $this->connID) {
            return;
        }

        foreach (self::PRAGMAS as $pragma) {
            $this->connID->exec($pragma);
        }
    }
}

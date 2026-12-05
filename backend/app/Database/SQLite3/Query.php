<?php

declare(strict_types=1);

namespace App\Database\SQLite3;

use CodeIgniter\Database\Query as BaseQuery;

/**
 * Lets the custom connection driver resolve its companion query class.
 */
class Query extends BaseQuery
{
}

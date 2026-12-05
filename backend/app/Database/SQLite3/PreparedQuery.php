<?php

declare(strict_types=1);

namespace App\Database\SQLite3;

use CodeIgniter\Database\SQLite3\PreparedQuery as BasePreparedQuery;

/**
 * Lets the custom connection driver resolve its companion prepared query class.
 */
class PreparedQuery extends BasePreparedQuery
{
}

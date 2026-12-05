<?php

declare(strict_types=1);

namespace App\Database\SQLite3;

use CodeIgniter\Database\SQLite3\Result as BaseResult;

/**
 * Lets the custom connection driver resolve its companion result class.
 */
class Result extends BaseResult
{
}

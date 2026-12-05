<?php

declare(strict_types=1);

namespace App\Database\SQLite3;

use CodeIgniter\Database\SQLite3\Builder as BaseBuilder;

/**
 * Lets the custom connection driver resolve its companion builder class.
 */
class Builder extends BaseBuilder
{
}

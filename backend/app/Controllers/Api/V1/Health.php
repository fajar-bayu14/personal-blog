<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use CodeIgniter\HTTP\ResponseInterface;
use Throwable;

final class Health extends BaseApiController
{
    public function index(): ResponseInterface
    {
        try {
            db_connect()->query('SELECT 1');
        } catch (Throwable $e) {
            log_message('error', 'Health check database failure: {message}', ['message' => $e->getMessage()]);

            return $this->error('Database unreachable', null, 503);
        }

        return $this->success([
            'status'   => 'ok',
            'database' => 'ok',
            'time'     => date(DATE_ATOM),
        ]);
    }
}

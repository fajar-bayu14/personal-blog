<?php

declare(strict_types=1);

namespace App\Controllers\Api;

use App\Libraries\ApiResponse;
use CodeIgniter\Controller;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Base class for API controllers. Sets the shared JSON envelope.
 */
abstract class BaseApiController extends Controller
{
    /**
     * @param array<string, mixed>|null $meta
     */
    protected function success(
        mixed $data = null,
        string $message = 'OK',
        ?array $meta = null,
        int $status = 200,
    ): ResponseInterface {
        return $this->response
            ->setStatusCode($status)
            ->setJSON(ApiResponse::success($data, $message, $meta));
    }

    /**
     * @param array<string, mixed>|null $errors
     */
    protected function error(string $message, ?array $errors = null, int $status = 400): ResponseInterface
    {
        return $this->response
            ->setStatusCode($status)
            ->setJSON(ApiResponse::error($message, $errors));
    }
}

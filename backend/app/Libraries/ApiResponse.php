<?php

declare(strict_types=1);

namespace App\Libraries;

/**
 * Builds the JSON envelope shared by every API response.
 */
final class ApiResponse
{
    /**
     * @return array{success: true, message: string, data: mixed, meta: array<string, mixed>|null}
     */
    public static function success(mixed $data = null, string $message = 'OK', ?array $meta = null): array
    {
        return [
            'success' => true,
            'message' => $message,
            'data'    => $data,
            'meta'    => $meta,
        ];
    }

    /**
     * @return array{success: false, message: string, errors: array<string, mixed>|null}
     */
    public static function error(string $message, ?array $errors = null): array
    {
        return [
            'success' => false,
            'message' => $message,
            'errors'  => $errors,
        ];
    }
}

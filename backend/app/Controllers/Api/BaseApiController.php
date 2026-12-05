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
            ->setHeader('Cache-Control', 'no-store, max-age=0')
            ->setStatusCode($status)
            ->setJSON(ApiResponse::success($data, $message, $meta));
    }

    /**
     * Cacheable public JSON response with ETag/304 handling.
     *
     * @param array<string, mixed>|null $meta
     */
    protected function cachedSuccess(
        mixed $data = null,
        string $message = 'OK',
        ?array $meta = null,
        int $maxAge = 60,
        int $status = 200,
    ): ResponseInterface {
        $this->response->setJSON(ApiResponse::success($data, $message, $meta));
        $body = (string) $this->response->getBody();
        $etag = '"' . sha1($body) . '"';

        $this->response->removeHeader('Cache-Control');

        $this->response
            ->setHeader('ETag', $etag)
            ->setHeader(
                'Cache-Control',
                'public, max-age=0, s-maxage=' . $maxAge . ', stale-while-revalidate=300',
            );

        if ($this->etagMatches($this->request->getHeaderLine('If-None-Match'), $etag)) {
            return $this->response->setStatusCode(304)->setBody('');
        }

        return $this->response->setStatusCode($status);
    }

    /**
     * @param array<string, mixed>|null $errors
     */
    protected function error(string $message, ?array $errors = null, int $status = 400): ResponseInterface
    {
        return $this->response
            ->setHeader('Cache-Control', 'no-store, max-age=0')
            ->setStatusCode($status)
            ->setJSON(ApiResponse::error($message, $errors));
    }

    private function etagMatches(string $ifNoneMatch, string $etag): bool
    {
        foreach (explode(',', $ifNoneMatch) as $candidate) {
            $candidate = trim($candidate);

            if ($candidate === '*' || $candidate === $etag || $candidate === 'W/' . $etag) {
                return true;
            }
        }

        return false;
    }
}

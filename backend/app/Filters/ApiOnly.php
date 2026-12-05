<?php

declare(strict_types=1);

namespace App\Filters;

use App\Libraries\ApiResponse;
use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;

/**
 * Rejects every route that is not handled by an API controller.
 */
class ApiOnly implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        if (! $request instanceof IncomingRequest || $request->is('OPTIONS')) {
            return null;
        }

        $controller = service('router')->controllerName();
        $controller = is_string($controller) ? ltrim($controller, '\\') : '';

        if (str_starts_with($controller, 'App\\Controllers\\Api\\')) {
            return null;
        }

        return service('response')
            ->setStatusCode(404)
            ->setJSON(ApiResponse::error('Not Found'));
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return null;
    }
}

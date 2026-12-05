<?php

declare(strict_types=1);

namespace App\Libraries;

use CodeIgniter\Debug\BaseExceptionHandler;
use CodeIgniter\Debug\ExceptionHandler;
use CodeIgniter\Debug\ExceptionHandlerInterface;
use CodeIgniter\HTTP\CLIRequest;
use CodeIgniter\HTTP\Cors as CorsService;
use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Throwable;

/**
 * Returns the API error envelope for every web failure.
 */
final class ApiExceptionHandler extends BaseExceptionHandler implements ExceptionHandlerInterface
{
    public function handle(
        Throwable $exception,
        RequestInterface $request,
        ResponseInterface $response,
        int $statusCode,
        int $exitCode,
    ): void {
        if ($request instanceof CLIRequest) {
            (new ExceptionHandler($this->config))->handle($exception, $request, $response, $statusCode, $exitCode);

            return;
        }

        $response->setStatusCode($statusCode);

        if ($request instanceof IncomingRequest && $request->hasHeader('Origin')) {
            CorsService::factory()->addResponseHeaders($request, $response);
        }

        $message = $statusCode >= 500 ? 'Server Error' : $response->getReasonPhrase();

        $response->setJSON(ApiResponse::error($message !== '' ? $message : 'Request failed'))->send();
    }
}

<?php

use App\Libraries\ApiExceptionHandler;
use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\HTTP\IncomingRequest;
use CodeIgniter\HTTP\URI;
use CodeIgniter\HTTP\UserAgent;
use CodeIgniter\Test\CIUnitTestCase;
use Config\App;
use Config\Exceptions as ExceptionsConfig;

/**
 * @internal
 */
final class ApiExceptionHandlerTest extends CIUnitTestCase
{
    public function testAllWebFailuresUseApiHandler(): void
    {
        $handler = (new ExceptionsConfig())->handler(404, PageNotFoundException::forPageNotFound());

        $this->assertInstanceOf(ApiExceptionHandler::class, $handler);
    }

    public function testServerErrorHidesExceptionMessage(): void
    {
        $handler  = new ApiExceptionHandler(new ExceptionsConfig());
        $response = service('response', null, false);

        ob_start();
        $handler->handle(new \RuntimeException('database password leaked'), $this->request(), $response, 500, 1);
        $output = ob_get_clean();

        $body = json_decode($output, true);

        $this->assertFalse($body['success']);
        $this->assertSame('Server Error', $body['message']);
        $this->assertNull($body['errors']);
        $this->assertStringNotContainsString('database password leaked', $output);
        $this->assertStringNotContainsString('Backtrace', $output);
    }

    public function testErrorResponseIncludesCorsForOrigin(): void
    {
        $handler  = new ApiExceptionHandler(new ExceptionsConfig());
        $response = service('response', null, false);

        ob_start();
        $handler->handle(PageNotFoundException::forPageNotFound(), $this->request('http://localhost:3000'), $response, 404, 1);
        ob_get_clean();

        $this->assertSame('http://localhost:3000', $response->getHeaderLine('Access-Control-Allow-Origin'));
    }

    private function request(?string $origin = null): IncomingRequest
    {
        $request = new IncomingRequest(new App(), new URI('http://localhost/api/v1/missing'), 'php://input', new UserAgent());

        if ($origin !== null) {
            $request->setHeader('Origin', $origin);
        }

        return $request;
    }
}

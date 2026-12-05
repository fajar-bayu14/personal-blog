<?php

use CodeIgniter\Exceptions\PageNotFoundException;
use CodeIgniter\Test\CIUnitTestCase;
use CodeIgniter\Test\FeatureTestTrait;

/**
 * @internal
 */
final class ApiFoundationTest extends CIUnitTestCase
{
    use FeatureTestTrait;

    public function testHealthReturnsSuccessEnvelope(): void
    {
        $result = $this->get('api/v1/health');

        $result->assertStatus(200);
        $result->assertHeader('Content-Type', 'application/json; charset=UTF-8');

        $body = json_decode($result->getJSON(), true);

        $this->assertTrue($body['success']);
        $this->assertSame('OK', $body['message']);
        $this->assertSame('ok', $body['data']['status']);
        $this->assertSame('ok', $body['data']['database']);
        $this->assertArrayHasKey('meta', $body);
    }

    public function testNonApiRouteIsBlockedWithJson(): void
    {
        $result = $this->withRoutes([
            ['GET', 'blocked', static fn () => 'html view'],
        ])->get('blocked');

        $result->assertStatus(404);

        $body = json_decode($result->getJSON(), true);

        $this->assertFalse($body['success']);
        $this->assertStringNotContainsString('html view', (string) $result->getJSON());
    }

    public function testUnknownApiRouteThrowsNotFound(): void
    {
        $this->expectException(PageNotFoundException::class);

        $this->get('api/v1/does-not-exist');
    }

    public function testAllowedOriginGetsCorsHeaders(): void
    {
        $result = $this->withHeaders(['Origin' => 'http://localhost:3000'])->get('api/v1/health');

        $this->assertSame('http://localhost:3000', $result->response()->getHeaderLine('Access-Control-Allow-Origin'));
    }

    public function testUnlistedOriginIsNotGranted(): void
    {
        $result = $this->withHeaders(['Origin' => 'http://evil.test'])->get('api/v1/health');

        $this->assertNotSame('http://evil.test', $result->response()->getHeaderLine('Access-Control-Allow-Origin'));
    }
}

<?php

use CodeIgniter\Test\CIUnitTestCase;
use Config\App;

/**
 * @internal
 */
final class AppConfigTest extends CIUnitTestCase
{
    private string|false $previous;

    protected function setUp(): void
    {
        parent::setUp();
        $this->previous = getenv('TRUSTED_PROXIES');
    }

    protected function tearDown(): void
    {
        if ($this->previous === false) {
            putenv('TRUSTED_PROXIES');
            unset($_ENV['TRUSTED_PROXIES'], $_SERVER['TRUSTED_PROXIES']);
        } else {
            putenv('TRUSTED_PROXIES=' . $this->previous);
            $_ENV['TRUSTED_PROXIES'] = $this->previous;
        }

        parent::tearDown();
    }

    public function testTrustedProxiesAreParsed(): void
    {
        $_ENV['TRUSTED_PROXIES'] = '127.0.0.1, 10.0.0.2';
        putenv('TRUSTED_PROXIES=127.0.0.1, 10.0.0.2');

        $app = new App();

        $this->assertSame(['127.0.0.1', '10.0.0.2'], $app->proxyIPs);
    }

    public function testEmptyProxiesStayEmpty(): void
    {
        $_ENV['TRUSTED_PROXIES'] = '';
        putenv('TRUSTED_PROXIES=');

        $app = new App();

        $this->assertSame([], $app->proxyIPs);
    }
}

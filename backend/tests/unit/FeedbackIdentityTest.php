<?php

use App\Libraries\FeedbackIdentity;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class FeedbackIdentityTest extends CIUnitTestCase
{
    private const SECRET = '0123456789abcdef0123456789abcdef';

    public function testHashesAreStableAndDifferent(): void
    {
        $identity = new FeedbackIdentity(self::SECRET);

        $first = $identity->visitorHash('127.0.0.1', 'Browser');
        $again = $identity->visitorHash('127.0.0.1', 'Browser');
        $other = $identity->visitorHash('127.0.0.2', 'Browser');

        $this->assertSame($first, $again);
        $this->assertNotSame($first, $other);
        $this->assertSame(64, strlen($first));
        $this->assertStringNotContainsString('127.0.0.1', $first);
    }

    public function testIpAndUserAgentHashesDiffer(): void
    {
        $identity = new FeedbackIdentity(self::SECRET);

        $this->assertNotSame(
            $identity->ipHash('127.0.0.1'),
            $identity->userAgentHash('Browser'),
        );
    }

    public function testShortSecretIsRejected(): void
    {
        $this->expectException(RuntimeException::class);

        new FeedbackIdentity('short');
    }
}

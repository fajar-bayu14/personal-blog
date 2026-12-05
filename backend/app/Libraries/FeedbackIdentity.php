<?php

declare(strict_types=1);

namespace App\Libraries;

use RuntimeException;

final class FeedbackIdentity
{
    private string $secret;

    public function __construct(?string $secret = null)
    {
        $this->secret = $secret ?? (string) env('FEEDBACK_SECRET', env('JWT_SECRET', ''));

        if (strlen($this->secret) < 32) {
            throw new RuntimeException('FEEDBACK_SECRET or JWT_SECRET must be at least 32 characters.');
        }
    }

    public function ipHash(string $ipAddress): string
    {
        return hash_hmac('sha256', 'ip|' . $ipAddress, $this->secret);
    }

    public function visitorHash(string $ipAddress, string $userAgent): string
    {
        return hash_hmac('sha256', 'visitor|' . $ipAddress . '|' . $userAgent, $this->secret);
    }

    public function userAgentHash(string $userAgent): string
    {
        return hash_hmac('sha256', 'ua|' . $userAgent, $this->secret);
    }
}

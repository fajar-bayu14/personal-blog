<?php

declare(strict_types=1);

namespace App\Libraries;

final class RevalidationNotifier
{
    private string $url;
    private string $secret;

    public function __construct(?string $url = null, ?string $secret = null)
    {
        $this->url    = $url ?? (string) env('FRONTEND_REVALIDATE_URL', '');
        $this->secret = $secret ?? (string) env('REVALIDATE_SECRET', '');
    }

    /**
     * @param list<string> $tags
     */
    public function notify(array $tags, ?string $slug = null): void
    {
        if (ENVIRONMENT === 'testing') {
            return;
        }

        if ($this->url === '' || $this->secret === '') {
            log_message('warning', 'Revalidation skipped: FRONTEND_REVALIDATE_URL or REVALIDATE_SECRET is not set.');

            return;
        }

        $payload = json_encode([
            'secret' => $this->secret,
            'tags'   => $tags,
            'slug'   => $slug,
        ], JSON_UNESCAPED_SLASHES);

        if ($payload === false) {
            log_message('error', 'Revalidation payload could not be encoded.');

            return;
        }

        $context = stream_context_create([
            'http' => [
                'method'        => 'POST',
                'header'        => "Content-Type: application/json\r\nAccept: application/json\r\n",
                'content'       => $payload,
                'timeout'       => 2,
                'ignore_errors' => true,
            ],
        ]);

        $result = @file_get_contents($this->url, false, $context);
        $status = $http_response_header[0] ?? '';

        if ($result === false || ! str_contains($status, ' 200 ')) {
            log_message('error', 'Revalidation webhook failed: {status}', ['status' => $status !== '' ? $status : 'unreachable']);
        }
    }
}

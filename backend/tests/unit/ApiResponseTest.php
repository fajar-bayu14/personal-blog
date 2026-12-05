<?php

use App\Libraries\ApiResponse;
use CodeIgniter\Test\CIUnitTestCase;

/**
 * @internal
 */
final class ApiResponseTest extends CIUnitTestCase
{
    public function testSuccessEnvelope(): void
    {
        $this->assertSame([
            'success' => true,
            'message' => 'OK',
            'data'    => ['id' => 1],
            'meta'    => null,
        ], ApiResponse::success(['id' => 1]));
    }

    public function testErrorEnvelope(): void
    {
        $this->assertSame([
            'success' => false,
            'message' => 'Validation failed',
            'errors'  => ['slug' => 'Slug sudah digunakan.'],
        ], ApiResponse::error('Validation failed', ['slug' => 'Slug sudah digunakan.']));
    }
}

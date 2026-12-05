<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\SettingsService;
use CodeIgniter\HTTP\ResponseInterface;

final class Setting extends BaseApiController
{
    public function index(): ResponseInterface
    {
        return $this->cachedSuccess((new SettingsService())->publicSettings(), 'OK', null, 300);
    }
}

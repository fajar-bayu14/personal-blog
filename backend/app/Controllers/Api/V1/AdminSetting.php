<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\RevalidationNotifier;
use App\Libraries\SettingsService;
use CodeIgniter\HTTP\ResponseInterface;

final class AdminSetting extends BaseApiController
{
    public function update(): ResponseInterface
    {
        $input = $this->request->getJSON(true);

        if (! is_array($input)) {
            return $this->error('Invalid settings payload', null, 422);
        }

        $settings = (new SettingsService())->update($input);
        (new RevalidationNotifier())->notify(['settings']);

        return $this->success($settings, 'Settings updated');
    }
}

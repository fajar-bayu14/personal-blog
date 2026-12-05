<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use CodeIgniter\HTTP\ResponseInterface;

final class Auth extends BaseApiController
{
    public function login(): ResponseInterface
    {
        $input    = $this->input();
        $email    = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        if ($email === '' || $password === '') {
            return $this->error('Email and password are required', [
                'email'    => 'Email is required.',
                'password' => 'Password is required.',
            ], 422);
        }

        $throttler = service('throttler');
        $ipKey     = 'login_ip_' . sha1($this->request->getIPAddress());
        $key       = 'login_' . sha1($this->request->getIPAddress() . '|' . $email);

        if (! $throttler->check($ipKey, 20, 60)) {
            return $this->error('Too many login attempts. Try again later.', null, 429);
        }

        if (! $throttler->check($key, 5, 60)) {
            return $this->error('Too many login attempts. Try again later.', null, 429);
        }

        $result = service('auth')->login($email, $password);

        if ($result === null) {
            return $this->error('Invalid credentials', null, 401);
        }

        return $this->success($result, 'Logged in');
    }

    public function refresh(): ResponseInterface
    {
        $refreshToken = (string) ($this->input()['refresh_token'] ?? '');

        if ($refreshToken === '') {
            return $this->error('Invalid refresh token', null, 401);
        }

        $result = service('auth')->refresh($refreshToken);

        if ($result === null) {
            return $this->error('Invalid refresh token', null, 401);
        }

        return $this->success($result, 'Token refreshed');
    }

    public function me(): ResponseInterface
    {
        $user = service('auth')->currentUser();

        if ($user === null) {
            return $this->error('Unauthenticated', null, 401);
        }

        return $this->success($user);
    }

    public function logout(): ResponseInterface
    {
        $refreshToken = (string) ($this->input()['refresh_token'] ?? '');

        if ($refreshToken !== '') {
            service('auth')->logout($refreshToken);
        }

        return $this->success(null, 'Logged out');
    }

    /**
     * @return array<string, mixed>
     */
    private function input(): array
    {
        $input = $this->request->getJSON(true);

        return is_array($input) ? $input : [];
    }
}

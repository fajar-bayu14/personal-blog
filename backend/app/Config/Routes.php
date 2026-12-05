<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->group('api/v1', ['namespace' => 'App\Controllers\Api\V1'], static function (RouteCollection $routes): void {
    $routes->get('health', 'Health::index');
    $routes->get('posts', 'Post::index');
    $routes->post('posts/(:segment)/view', 'Post::view/$1');
    $routes->get('posts/(:segment)', 'Post::show/$1');
    $routes->post('auth/login', 'Auth::login');
    $routes->post('auth/refresh', 'Auth::refresh');
    $routes->get('auth/me', 'Auth::me', ['filter' => 'auth']);
    $routes->post('auth/logout', 'Auth::logout');
    $routes->options('(:any)', static fn () => service('response')->setStatusCode(204));
});

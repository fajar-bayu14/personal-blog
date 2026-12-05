<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */
$routes->group('api/v1', ['namespace' => 'App\Controllers\Api\V1'], static function (RouteCollection $routes): void {
    $routes->get('health', 'Health::index');
    $routes->get('posts', 'Post::index');
    $routes->post('posts/(:segment)/view', 'Post::view/$1');
    $routes->post('posts/(:segment)/like', 'Like::create/$1');
    $routes->get('posts/(:segment)/comments', 'Comment::index/$1');
    $routes->post('posts/(:segment)/comments', 'Comment::create/$1');
    $routes->get('posts/(:segment)/related', 'Post::related/$1');
    $routes->get('posts/(:segment)', 'Post::show/$1');
    $routes->get('categories', 'Category::index');
    $routes->get('tags', 'Tag::index');
    $routes->get('settings', 'Setting::index');
    $routes->get('sitemap-data', 'Sitemap::index');
    $routes->post('auth/login', 'Auth::login');
    $routes->post('auth/refresh', 'Auth::refresh');
    $routes->get('auth/me', 'Auth::me', ['filter' => 'auth']);
    $routes->post('auth/logout', 'Auth::logout');
    $routes->get('media/(:segment)', 'Media::file/$1');
    $routes->get('admin/media', 'AdminMedia::index', ['filter' => 'auth']);
    $routes->post('admin/media', 'AdminMedia::upload', ['filter' => 'auth']);
    $routes->delete('admin/media/(:segment)', 'AdminMedia::delete/$1', ['filter' => 'auth']);
    $routes->get('admin/posts', 'AdminPost::index', ['filter' => 'auth']);
    $routes->post('admin/posts', 'AdminPost::create', ['filter' => 'auth']);
    $routes->get('admin/posts/(:segment)', 'AdminPost::show/$1', ['filter' => 'auth']);
    $routes->put('admin/posts/(:segment)', 'AdminPost::update/$1', ['filter' => 'auth']);
    $routes->delete('admin/posts/(:segment)', 'AdminPost::delete/$1', ['filter' => 'auth']);
    $routes->post('admin/categories', 'AdminCategory::create', ['filter' => 'auth']);
    $routes->put('admin/categories/(:segment)', 'AdminCategory::update/$1', ['filter' => 'auth']);
    $routes->delete('admin/categories/(:segment)', 'AdminCategory::delete/$1', ['filter' => 'auth']);
    $routes->post('admin/tags', 'AdminTag::create', ['filter' => 'auth']);
    $routes->put('admin/tags/(:segment)', 'AdminTag::update/$1', ['filter' => 'auth']);
    $routes->delete('admin/tags/(:segment)', 'AdminTag::delete/$1', ['filter' => 'auth']);
    $routes->put('admin/settings', 'AdminSetting::update', ['filter' => 'auth']);
    $routes->get('admin/stats', 'AdminStats::index', ['filter' => 'auth']);
    $routes->get('admin/comments', 'AdminComment::index', ['filter' => 'auth']);
    $routes->put('admin/comments/(:segment)/approve', 'AdminComment::approve/$1', ['filter' => 'auth']);
    $routes->put('admin/comments/(:segment)/spam', 'AdminComment::spam/$1', ['filter' => 'auth']);
    $routes->delete('admin/comments/(:segment)', 'AdminComment::delete/$1', ['filter' => 'auth']);
    $routes->options('(:any)', static fn () => service('response')->setStatusCode(204));
});

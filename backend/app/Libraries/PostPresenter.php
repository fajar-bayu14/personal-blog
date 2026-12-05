<?php

declare(strict_types=1);

namespace App\Libraries;

final class PostPresenter
{
    /**
     * @param array<string, mixed>      $post
     * @param array<string, mixed>|null $category
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>
     */
    public static function summary(array $post, ?array $category, ?array $media, array $tags = []): array
    {
        return [
            'id'               => (int) $post['id'],
            'title'            => $post['title'],
            'slug'             => $post['slug'],
            'excerpt'          => $post['excerpt'],
            'is_featured'      => (bool) $post['is_featured'],
            'reading_time_min' => (int) $post['reading_time_min'],
            'views_count'      => (int) $post['views_count'],
            'likes_count'      => (int) ($post['likes_count'] ?? 0),
            'comments_count'   => (int) ($post['comments_count'] ?? 0),
            'published_at'     => $post['published_at'],
            'created_at'       => $post['created_at'],
            'updated_at'       => $post['updated_at'],
            'category'         => self::category($category),
            'tags'             => array_map(self::tag(...), $tags),
            'featured_media'   => self::media($media),
        ];
    }

    /**
     * @param array<string, mixed>      $post
     * @param array<string, mixed>|null $category
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>
     */
    public static function detail(array $post, ?array $category, ?array $media, array $tags = []): array
    {
        return array_merge(self::summary($post, $category, $media, $tags), [
            'content_md'       => $post['content_md'],
            'meta_title'       => $post['meta_title'],
            'meta_description' => $post['meta_description'],
            'canonical_url'    => $post['canonical_url'],
            'og_image_url'     => $post['og_image_url'],
            'noindex'          => (bool) $post['noindex'],
        ]);
    }

    /**
     * @param array<string, mixed>      $post
     * @param array<string, mixed>|null $category
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>
     */
    public static function adminSummary(array $post, ?array $category, ?array $media, array $tags = []): array
    {
        return array_merge(self::summary($post, $category, $media, $tags), [
            'status'            => $post['status'],
            'category_id'      => $post['category_id'] === null ? null : (int) $post['category_id'],
            'featured_media_id' => $post['featured_media_id'] === null ? null : (int) $post['featured_media_id'],
        ]);
    }

    /**
     * @param array<string, mixed>      $post
     * @param array<string, mixed>|null $category
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>
     */
    public static function adminDetail(array $post, ?array $category, ?array $media, array $tags = []): array
    {
        return array_merge(self::detail($post, $category, $media, $tags), [
            'status'            => $post['status'],
            'category_id'      => $post['category_id'] === null ? null : (int) $post['category_id'],
            'featured_media_id' => $post['featured_media_id'] === null ? null : (int) $post['featured_media_id'],
        ]);
    }

    /**
     * @param array<string, mixed>|null $category
     *
     * @return array<string, mixed>|null
     */
    public static function category(?array $category): ?array
    {
        return $category === null ? null : [
            'id'   => (int) $category['id'],
            'name' => $category['name'],
            'slug' => $category['slug'],
        ];
    }

    /**
     * @param array<string, mixed> $tag
     *
     * @return array<string, mixed>
     */
    public static function tag(array $tag): array
    {
        return [
            'id'   => (int) $tag['id'],
            'name' => $tag['name'],
            'slug' => $tag['slug'],
        ];
    }

    /**
     * @param array<string, mixed>|null $media
     *
     * @return array<string, mixed>|null
     */
    public static function media(?array $media): ?array
    {
        return $media === null ? null : [
            'id'            => (int) $media['id'],
            'filename'      => $media['filename'],
            'original_name' => $media['original_name'],
            'mime_type'     => $media['mime_type'],
            'size_bytes'    => (int) $media['size_bytes'],
            'width'         => (int) $media['width'],
            'height'        => (int) $media['height'],
            'url_path'      => $media['url_path'],
            'alt_text'      => $media['alt_text'],
            'created_at'    => $media['created_at'],
        ];
    }
}

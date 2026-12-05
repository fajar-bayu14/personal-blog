<?php

declare(strict_types=1);

namespace App\Models;

use CodeIgniter\Model;

class PostModel extends Model
{
    protected $table         = 'posts';
    protected $primaryKey    = 'id';
    protected $allowedFields = [
        'category_id',
        'featured_media_id',
        'title',
        'slug',
        'excerpt',
        'content_md',
        'status',
        'is_featured',
        'reading_time_min',
        'meta_title',
        'meta_description',
        'canonical_url',
        'og_image_url',
        'noindex',
        'published_at',
    ];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';
    protected $returnType    = 'array';

    public function published(): self
    {
        return $this->where('status', 'published');
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findPublishedBySlug(string $slug): ?array
    {
        return $this->published()->where('slug', $slug)->first();
    }

    /**
     * Adds one view without read-modify-write races.
     */
    public function incrementViews(int $postId): void
    {
        $this->builder()
            ->where('id', $postId)
            ->increment('views_count');
    }
}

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

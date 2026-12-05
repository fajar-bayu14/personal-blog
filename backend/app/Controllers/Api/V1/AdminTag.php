<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\RevalidationNotifier;
use App\Libraries\SlugService;
use CodeIgniter\HTTP\ResponseInterface;

final class AdminTag extends BaseApiController
{
    public function create(): ResponseInterface
    {
        $input = $this->input();
        $name  = trim((string) ($input['name'] ?? ''));

        if ($name === '') {
            return $this->error('Tag name is required', ['name' => 'Name is required.'], 422);
        }

        $source = trim((string) ($input['slug'] ?? '')) ?: $name;
        $slug   = (new SlugService())->unique('tags', $source, 'tag');
        $now    = date('Y-m-d H:i:s');

        db_connect()->table('tags')->insert([
            'name'       => $name,
            'slug'       => $slug,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $tag = $this->present((int) db_connect()->insertID());
        (new RevalidationNotifier())->notify(['tags', 'posts']);

        return $this->success($tag, 'Tag created', null, 201);
    }

    public function update(string $id): ResponseInterface
    {
        $tagId = (int) $id;
        $tag   = db_connect()->table('tags')->where('id', $tagId)->get()->getRowArray();

        if ($tag === null) {
            return $this->error('Tag not found', null, 404);
        }

        $input = $this->input();
        $name  = trim((string) ($input['name'] ?? ''));

        if ($name === '') {
            return $this->error('Tag name is required', ['name' => 'Name is required.'], 422);
        }

        db_connect()->table('tags')->where('id', $tagId)->update([
            'name'       => $name,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);

        (new RevalidationNotifier())->notify(['tags', 'posts']);

        return $this->success($this->present($tagId), 'Tag updated');
    }

    public function delete(string $id): ResponseInterface
    {
        $tagId = (int) $id;
        $tag   = db_connect()->table('tags')->where('id', $tagId)->get()->getRowArray();

        if ($tag === null) {
            return $this->error('Tag not found', null, 404);
        }

        db_connect()->table('tags')->where('id', $tagId)->delete();
        (new RevalidationNotifier())->notify(['tags', 'posts']);

        return $this->success(null, 'Tag deleted');
    }

    /**
     * @return array<string, mixed>
     */
    private function present(int $id): array
    {
        $db  = db_connect();
        $tag = $db->table('tags')->select('id, name, slug')->where('id', $id)->get()->getRowArray();

        if ($tag === null) {
            return [];
        }

        $postIds = $db->table('post_tags')->select('post_id')->where('tag_id', $id)->get()->getResultArray();
        $count   = $postIds === []
            ? 0
            : $db->table('posts')
                ->whereIn('id', array_column($postIds, 'post_id'))
                ->where('status', 'published')
                ->countAllResults();

        return [
            'id'          => (int) $tag['id'],
            'name'        => $tag['name'],
            'slug'        => $tag['slug'],
            'posts_count' => $count,
        ];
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

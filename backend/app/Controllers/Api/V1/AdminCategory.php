<?php

declare(strict_types=1);

namespace App\Controllers\Api\V1;

use App\Controllers\Api\BaseApiController;
use App\Libraries\SlugService;
use CodeIgniter\HTTP\ResponseInterface;

final class AdminCategory extends BaseApiController
{
    public function create(): ResponseInterface
    {
        $input = $this->input();
        $name  = trim((string) ($input['name'] ?? ''));

        if ($name === '') {
            return $this->error('Category name is required', ['name' => 'Name is required.'], 422);
        }

        $source = trim((string) ($input['slug'] ?? '')) ?: $name;
        $slug   = (new SlugService())->unique('categories', $source, 'category');
        $now    = date('Y-m-d H:i:s');

        db_connect()->table('categories')->insert([
            'name'        => $name,
            'slug'        => $slug,
            'description' => $this->nullableString($input['description'] ?? null),
            'created_at'  => $now,
            'updated_at'  => $now,
        ]);

        return $this->success($this->present((int) db_connect()->insertID()), 'Category created', null, 201);
    }

    public function update(string $id): ResponseInterface
    {
        $categoryId = (int) $id;
        $category   = db_connect()->table('categories')->where('id', $categoryId)->get()->getRowArray();

        if ($category === null) {
            return $this->error('Category not found', null, 404);
        }

        $input = $this->input();
        $name  = trim((string) ($input['name'] ?? ''));

        if ($name === '') {
            return $this->error('Category name is required', ['name' => 'Name is required.'], 422);
        }

        db_connect()->table('categories')->where('id', $categoryId)->update([
            'name'        => $name,
            'description' => $this->nullableString($input['description'] ?? null),
            'updated_at'  => date('Y-m-d H:i:s'),
        ]);

        return $this->success($this->present($categoryId), 'Category updated');
    }

    public function delete(string $id): ResponseInterface
    {
        $categoryId = (int) $id;
        $category   = db_connect()->table('categories')->where('id', $categoryId)->get()->getRowArray();

        if ($category === null) {
            return $this->error('Category not found', null, 404);
        }

        db_connect()->table('categories')->where('id', $categoryId)->delete();

        return $this->success(null, 'Category deleted');
    }

    /**
     * @return array<string, mixed>
     */
    private function present(int $id): array
    {
        $category = db_connect()->table('categories')
            ->select('id, name, slug, description')
            ->where('id', $id)
            ->get()
            ->getRowArray();

        if ($category === null) {
            return [];
        }

        $count = db_connect()->table('posts')
            ->where('category_id', $id)
            ->where('status', 'published')
            ->countAllResults();

        return [
            'id'          => (int) $category['id'],
            'name'        => $category['name'],
            'slug'        => $category['slug'],
            'description' => $category['description'],
            'posts_count' => $count,
        ];
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $value = trim((string) $value);

        return $value === '' ? null : $value;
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

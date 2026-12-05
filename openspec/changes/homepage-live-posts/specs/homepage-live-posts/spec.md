# Homepage Live Posts Specification

## ADDED Requirements

### Requirement: Live Backend Fetch on Port 8080 (`GET /api/v1/posts`)
Homepage (`/`) MUST mengambil daftar artikel published secara langsung dari `GET /api/v1/posts` pada backend port `8080` (mendukung resolusi IPv4 `127.0.0.1:8080` agar kompatibel dengan `php spark serve`) dan tidak meng-cache status gagal/offline.

#### Scenario: Live posts from backend render on Homepage
- **WHEN** backend port `8080` aktif dan `GET /api/v1/posts` mengembalikan `success: true` dengan daftar artikel
- **THEN** Homepage merender artikel-artikel tersebut tanpa banner `Preview Mode: Data Dummy`

#### Scenario: Backend active with zero published posts shows empty state
- **WHEN** `GET /api/v1/posts` mengembalikan `success: true` dengan `data: []`
- **THEN** Homepage menampilkan pesan bahwa belum ada artikel terbit (bukan data dummy)

### Requirement: Derive Categories from Live Posts When `/categories` Endpoint Is Absent
Ketika endpoint `GET /api/v1/categories` belum tersedia di backend (404), Homepage MUST menurunkan daftar kategori unik beserta `posts_count` dari properti `category` pada hasil `GET /api/v1/posts`.

#### Scenario: Category filter bar works using live post categories
- **WHEN** `GET /api/v1/categories` mengembalikan 404 tetapi `GET /api/v1/posts` mengembalikan artikel yang memiliki `category: { id, name, slug }`
- **THEN** Category Filter Bar di Homepage tetap menampilkan kategori-kategori tersebut dengan jumlah artikel yang akurat

### Requirement: Summary DTO Compatibility (`Post::summary()`)
Tipe TypeScript `Post` di `frontend/src/types/api.ts` MUST kompatibel dengan payload `Post::summary()` dari backend yang tidak menyertakan kolom `status`, `noindex`, atau `category_id`.

#### Scenario: Post summary without status renders cleanly
- **WHEN** `GET /api/v1/posts` mengembalikan objek artikel tanpa field `status` atau `noindex`
- **THEN** TypeScript typecheck dan rendering `ArticleCard` serta `HomepageFeed` berjalan tanpa error

<?php

declare(strict_types=1);

namespace App\Database\Seeds;

use App\Models\PostModel;
use CodeIgniter\Database\Seeder;
use RuntimeException;

class DemoAiPostsSeeder extends Seeder
{
    /**
     * Demo images from Unsplash (Unsplash License), downloaded on first run.
     *
     * @var array<string, array{source: string, alt: string}>
     */
    public const IMAGES = [
        'ai-transformer.jpg' => [
            'source' => 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=1600&q=80&auto=format&fit=crop',
            'alt'    => 'Ilustrasi abstrak jaringan saraf dan model bahasa AI',
        ],
        'ai-rag.jpg' => [
            'source' => 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1600&q=80&auto=format&fit=crop',
            'alt'    => 'Robot humanoid menggambarkan sistem AI yang terhubung dengan data',
        ],
        'ai-fine-tuning.jpg' => [
            'source' => 'https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=1600&q=80&auto=format&fit=crop',
            'alt'    => 'Visualisasi data dan proses pelatihan model kecerdasan artifisial',
        ],
        'ai-agent.jpg' => [
            'source' => 'https://images.unsplash.com/photo-1676299081847-824916de030a?w=1600&q=80&auto=format&fit=crop',
            'alt'    => 'Ilustrasi AI agent dan otomasi alat digital',
        ],
        'ai-ethics.jpg' => [
            'source' => 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1600&q=80&auto=format&fit=crop',
            'alt'    => 'Robot dan manusia sebagai simbol etika kecerdasan artifisial',
        ],
    ];

    public function run()
    {
        if (ENVIRONMENT === 'production') {
            throw new RuntimeException('DemoAiPostsSeeder is disabled in production.');
        }

        $directory = FCPATH . 'uploads/demo';

        if (! is_dir($directory) && ! mkdir($directory, 0775, true) && ! is_dir($directory)) {
            throw new RuntimeException('Unable to create demo upload directory: ' . $directory);
        }

        $metadata = [];

        foreach (self::IMAGES as $filename => $image) {
            $path = $directory . '/' . $filename;

            if (! is_file($path)) {
                $this->download($image['source'], $path);
            }

            $metadata[$filename] = $this->metadata($path);
        }

        $db = db_connect();
        $db->transBegin();

        try {
            $categoryId  = $this->upsertCategory();
            $mediaIds    = [];
            $baseUrl     = rtrim((string) config('App')->baseURL, '/') ?: 'http://localhost:8080';

            foreach (self::IMAGES as $filename => $image) {
                $mediaIds[$filename] = $this->upsertMedia($filename, $image['alt'], $metadata[$filename]);
            }

            $model = model(PostModel::class);

            foreach ($this->posts() as $post) {
                $mediaId = $mediaIds[$post['image']];
                $data    = [
                    'category_id'      => $categoryId,
                    'featured_media_id' => $mediaId,
                    'title'            => $post['title'],
                    'slug'             => $post['slug'],
                    'excerpt'          => $post['excerpt'],
                    'content_md'       => $post['content_md'],
                    'status'           => 'published',
                    'is_featured'      => $post['is_featured'] ? 1 : 0,
                    'reading_time_min' => max(1, (int) ceil(str_word_count(strip_tags($post['content_md'])) / 200)),
                    'meta_title'       => $post['meta_title'],
                    'meta_description' => $post['meta_description'],
                    'canonical_url'    => null,
                    'og_image_url'     => $baseUrl . '/uploads/demo/' . $post['image'],
                    'noindex'          => 0,
                    'published_at'     => $post['published_at'],
                ];

                $existing = $model->where('slug', $post['slug'])->first();

                if ($existing === null) {
                    $postId = $model->insert($data);

                    if ($postId === false) {
                        throw new RuntimeException('Failed to insert demo post: ' . $post['slug']);
                    }
                } else {
                    $model->update($existing['id'], $data);
                    $postId = $existing['id'];
                }

                // views_count is excluded from mass assignment; set demo values directly.
                $this->db->table('posts')->where('id', $postId)->update(['views_count' => $post['views_count']]);
            }

            $db->transCommit();
        } catch (\Throwable $e) {
            $db->transRollback();

            throw $e;
        }
    }

    private function download(string $url, string $target): void
    {
        $context = stream_context_create([
            'http' => [
                'timeout'         => 20,
                'follow_location' => 1,
                'user_agent'      => 'MyBlogDemoSeeder/1.0',
            ],
        ]);

        $body = @file_get_contents($url, false, $context);

        if ($body === false || $body === '') {
            throw new RuntimeException('Failed to download demo image: ' . $url);
        }

        $temporary = $target . '.part';

        if (file_put_contents($temporary, $body) === false) {
            throw new RuntimeException('Failed to write demo image: ' . $target);
        }

        if (@getimagesize($temporary) === false) {
            @unlink($temporary);

            throw new RuntimeException('Downloaded file is not an image: ' . $url);
        }

        rename($temporary, $target);
    }

    /**
     * @return array{mime_type: string, width: int, height: int, size_bytes: int}
     */
    private function metadata(string $path): array
    {
        $info = @getimagesize($path);
        $size = @filesize($path);

        if ($info === false || $size === false) {
            throw new RuntimeException('Unable to read demo image metadata: ' . $path);
        }

        return [
            'mime_type'  => $info['mime'] ?? 'application/octet-stream',
            'width'      => $info[0],
            'height'     => $info[1],
            'size_bytes' => $size,
        ];
    }

    private function upsertCategory(): int
    {
        $row = $this->db->table('categories')->where('slug', 'ai')->get()->getRowArray();
        $now = date('Y-m-d H:i:s');

        $data = [
            'name'        => 'Artificial Intelligence',
            'slug'        => 'ai',
            'description' => 'Pembahasan dunia AI: model bahasa, RAG, fine-tuning, agent, dan etika.',
            'updated_at'  => $now,
        ];

        if ($row === null) {
            $this->db->table('categories')->insert($data + ['created_at' => $now]);

            return (int) $this->db->insertID();
        }

        $this->db->table('categories')->where('id', $row['id'])->update($data);

        return (int) $row['id'];
    }

    /**
     * @param array{mime_type: string, width: int, height: int, size_bytes: int} $metadata
     */
    private function upsertMedia(string $filename, string $alt, array $metadata): int
    {
        $row = $this->db->table('media')->where('filename', $filename)->get()->getRowArray();
        $now = date('Y-m-d H:i:s');

        $data = [
            'filename'      => $filename,
            'original_name' => $filename,
            'mime_type'     => $metadata['mime_type'],
            'size_bytes'    => $metadata['size_bytes'],
            'width'         => $metadata['width'],
            'height'        => $metadata['height'],
            'url_path'      => '/uploads/demo/' . $filename,
            'alt_text'      => $alt,
            'updated_at'    => $now,
        ];

        if ($row === null) {
            $this->db->table('media')->insert($data + ['created_at' => $now]);

            return (int) $this->db->insertID();
        }

        $this->db->table('media')->where('id', $row['id'])->update($data);

        return (int) $row['id'];
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function posts(): array
    {
        return [
            [
                'image'            => 'ai-transformer.jpg',
                'title'            => 'Cara Kerja Transformer dan Attention: Fondasi Model Bahasa Modern',
                'slug'             => 'cara-kerja-transformer-dan-attention',
                'excerpt'          => 'Attention bukan sekadar istilah populer. Ia menjelaskan bagaimana model bahasa menghubungkan kata, konteks, dan makna dalam satu mekanisme yang bisa diparalelkan.',
                'is_featured'      => true,
                'views_count'      => 1876,
                'published_at'     => '2026-12-05 09:00:00',
                'meta_title'       => 'Cara Kerja Transformer dan Attention',
                'meta_description' => 'Penjelasan konseptual tentang token, embedding, self-attention, dan multi-head attention pada model bahasa modern.',
                'content_md'       => <<<'MD'
## Mengapa Transformer Menjadi Standar

Hampir semua model bahasa besar saat ini memakai arsitektur **Transformer**. Sebelumnya, model urutan seperti RNN memproses kata satu per satu. Transformer memproses seluruh urutan sekaligus dan memakai *attention* untuk menentukan bagian mana yang paling relevan.

### Token dan Embedding

Teks dipecah menjadi token, lalu setiap token dipetakan menjadi vektor angka yang disebut embedding. Vektor ini membawa makna awal, tetapi belum mempertimbangkan konteks kalimat.

## Self-Attention dalam Praktik

Self-attention membandingkan setiap token dengan token lain. Hasilnya adalah bobot yang menunjukkan seberapa besar perhatian satu token terhadap token lainnya.

Bayangkan kalimat:

> "Kucing itu mengejar bola karena ia lapar."

Kata **ia** perlu terhubung ke **kucing**, bukan ke **bola**. Attention membantu model membangun hubungan tersebut tanpa aturan linguistik manual.

### Query, Key, dan Value

Setiap token menghasilkan tiga representasi:

- **Query**: apa yang dicari token ini.
- **Key**: informasi yang ditawarkan token lain.
- **Value**: isi yang akan dibawa jika token tersebut relevan.

Skor attention dihitung dari kedekatan query dan key, lalu dipakai untuk menimbang value.

## Multi-Head Attention

Satu kepala attention mungkin fokus pada hubungan sintaksis, kepala lain pada hubungan makna. Dengan beberapa kepala secara paralel, model mendapat beberapa "sudut pandang" sekaligus.

## Dari Attention ke Model Bahasa

Setelah attention, hasilnya melewati feed-forward network, normalisasi, dan residual connection. Lapisan ini diulang puluhan kali. Pada tahap akhir, model memprediksi token berikutnya berdasarkan seluruh konteks.

Pemahaman ini penting sebelum masuk ke topik yang lebih jauh seperti **RAG**, fine-tuning, dan agent. Semua dibangun di atas fondasi yang sama: representasi token dan mekanisme attention.
MD,
            ],
            [
                'image'            => 'ai-rag.jpg',
                'title'            => 'RAG: Menghubungkan LLM dengan Data Sendiri Tanpa Halusinasi',
                'slug'             => 'rag-menghubungkan-llm-dengan-data-sendiri',
                'excerpt'          => 'Retrieval-Augmented Generation memberi model akses ke dokumen yang relevan sebelum menjawab, sehingga jawaban lebih faktual dan bisa ditelusuri.',
                'is_featured'      => false,
                'views_count'      => 1432,
                'published_at'     => '2026-12-04 14:20:00',
                'meta_title'       => 'RAG: Menghubungkan LLM dengan Data Sendiri',
                'meta_description' => 'Cara kerja Retrieval-Augmented Generation, komponen vector search, dan kapan RAG lebih tepat daripada fine-tuning.',
                'content_md'       => <<<'MD'
## Masalah Halusinasi

Model bahasa menghasilkan teks berdasarkan pola statistik. Ia tidak otomatis tahu isi dokumentasi internal, harga terbaru, atau kebijakan perusahaan. Ketika dipaksa menjawab, model bisa menghasilkan jawaban yang terdengar meyakinkan tetapi salah.

**RAG** mengurangi masalah ini dengan memberi model konteks tambahan yang diambil dari sumber terpercaya.

## Tiga Tahap RAG

### 1. Retrieval

Dokumen dipecah menjadi potongan kecil, lalu diubah menjadi embedding dan disimpan di vector database. Saat ada pertanyaan, sistem mencari potongan yang paling mirip secara semantik.

### 2. Augmentation

Potongan dokumen yang relevan disisipkan ke prompt bersama pertanyaan pengguna. Model diminta menjawab berdasarkan konteks tersebut.

### 3. Generation

Model menghasilkan jawaban dan, jika diminta, menyertakan sumber. Karena konteksnya terbatas pada dokumen yang ditemukan, ruang untuk berhalusinasi mengecil.

## Komponen yang Perlu Diperhatikan

- **Chunking**: ukuran potongan terlalu besar membuat konteks penuh noise; terlalu kecil menghilangkan makna.
- **Embedding model**: kualitas pencarian bergantung pada model yang dipakai.
- **Reranking**: hasil awal bisa diperbaiki dengan model reranker.
- **Evaluasi**: ukur relevansi retrieval dan akurasi jawaban secara terpisah.

## Kapan RAG Cocok?

RAG cocok ketika pengetahuan berubah sering, jawaban harus bisa ditelusuri, dan data tidak aman untuk dimasukkan ke proses training. Fine-tuning lebih tepat untuk mengubah gaya, format, atau perilaku model.

Kombinasi keduanya juga mungkin: RAG untuk pengetahuan faktual, fine-tuning untuk cara menjawab.
MD,
            ],
            [
                'image'            => 'ai-fine-tuning.jpg',
                'title'            => 'Fine-Tuning vs Prompt Engineering: Kapan Memilih yang Mana?',
                'slug'             => 'fine-tuning-vs-prompt-engineering',
                'excerpt'          => 'Prompt engineering cepat dan murah; fine-tuning lebih mahal tetapi konsisten. Kuncinya adalah memahami jenis masalah yang sedang diselesaikan.',
                'is_featured'      => false,
                'views_count'      => 998,
                'published_at'     => '2026-12-03 10:15:00',
                'meta_title'       => 'Fine-Tuning vs Prompt Engineering',
                'meta_description' => 'Perbandingan prompt engineering dan fine-tuning dari sisi biaya, konsistensi, data, dan risiko operasional.',
                'content_md'       => <<<'MD'
## Dua Pendekatan yang Sering Dibandingkan

Prompt engineering dan fine-tuning sama-sama bertujuan membuat model memberikan hasil yang diinginkan. Perbedaannya terletak pada di mana perubahan dilakukan.

## Prompt Engineering

Prompt engineering mengubah instruksi, contoh, dan format keluaran tanpa melatih ulang model.

**Kelebihan:**

- Cepat diuji dan diubah.
- Tidak perlu data training.
- Biaya awal rendah.

**Kekurangan:**

- Perilaku bisa berubah antarversi model.
- Prompt panjang menambah biaya token.
- Sulit menjamin format yang sangat ketat.

## Fine-Tuning

Fine-tuning melatih model tambahan dengan pasangan input-output contoh. Tujuannya bukan menambah pengetahuan umum, melainkan mengubah perilaku.

**Kelebihan:**

- Konsisten untuk tugas sempit.
- Bisa memakai prompt lebih pendek.
- Gaya dan format keluaran lebih mudah dikendalikan.

**Kekurangan:**

- Butuh dataset berkualitas.
- Ada biaya training dan evaluasi.
- Risiko overfitting pada contoh yang buruk.

## Cara Memilih

Mulailah dari pertanyaan berikut:

1. Apakah masalah bisa diselesaikan dengan instruksi dan contoh yang lebih baik?
2. Apakah keluaran harus mengikuti format yang sangat ketat?
3. Apakah data contoh sudah cukup representatif?
4. Apakah pengetahuan berubah sering?

Jika jawabannya pengetahuan berubah sering, pertimbangkan **RAG**. Jika masalahnya konsistensi perilaku atau format, fine-tuning lebih masuk akal. Untuk banyak kasus, prompt yang baik sudah cukup sebelum melangkah ke training.
MD,
            ],
            [
                'image'            => 'ai-agent.jpg',
                'title'            => 'AI Agent dan Tool Use: Dari Chatbot Menjadi Sistem yang Bertindak',
                'slug'             => 'ai-agent-dan-tool-use',
                'excerpt'          => 'Agent menambahkan perencanaan, pemanggilan alat, dan memori ke atas model bahasa. Kekuatannya besar, tetapi risikonya juga perlu dikendalikan.',
                'is_featured'      => false,
                'views_count'      => 1205,
                'published_at'     => '2026-12-02 16:45:00',
                'meta_title'       => 'AI Agent dan Tool Use',
                'meta_description' => 'Komponen AI agent, pola tool use, memory, dan pengamanan eksekusi tindakan otomatis.',
                'content_md'       => <<<'MD'
## Dari Menjawab ke Bertindak

Chatbot biasa menerima pertanyaan dan mengembalikan teks. Agent menambahkan kemampuan untuk memecah tugas, memilih alat, mengeksekusi langkah, dan memeriksa hasil sebelum melanjutkan.

## Komponen Utama Agent

### Planning

Agent memecah tujuan besar menjadi langkah kecil. Pada implementasi sederhana, langkah-langkah ini disusun dalam satu prompt. Pada sistem yang lebih matang, hasil setiap langkah dievaluasi sebelum langkah berikutnya.

### Tools

Tool adalah fungsi yang bisa dipanggil agent, misalnya pencarian web, query database, atau pengiriman email. Setiap tool harus memiliki kontrak input yang jelas dan validasi.

### Memory

Memory jangka pendek menyimpan konteks percakapan. Memory jangka panjang dapat menyimpan preferensi atau hasil kerja sebelumnya.

## Pola Implementasi

1. Definisikan tujuan dan batas tindakan.
2. Berikan daftar tool yang sempit dan spesifik.
3. Validasi argumen sebelum eksekusi.
4. Catat setiap pemanggilan tool untuk audit.
5. Minta konfirmasi manusia untuk tindakan berisiko.

## Risiko yang Harus Dikendalikan

Agent yang bisa menjalankan kode, menghapus data, atau mengirim pesan memiliki dampak nyata. Batasi izin, gunakan sandbox, dan sediakan mekanisme berhenti. Jangan memberi agent akses penuh hanya karena tampilannya meyakinkan.

Agent yang baik bukan yang paling mandiri, melainkan yang tahu kapan harus berhenti dan meminta bantuan.
MD,
            ],
            [
                'image'            => 'ai-ethics.jpg',
                'title'            => 'Etika dan Keamanan Model AI: Risiko yang Sering Terlewat',
                'slug'             => 'etika-dan-keamanan-model-ai',
                'excerpt'          => 'Bias, privasi, prompt injection, dan kurangnya pengawasan adalah risiko nyata. Menambahkan guardrail sejak awal lebih murah daripada memperbaikinya setelah insiden.',
                'is_featured'      => false,
                'views_count'      => 764,
                'published_at'     => '2026-12-01 08:30:00',
                'meta_title'       => 'Etika dan Keamanan Model AI',
                'meta_description' => 'Risiko bias, privasi, prompt injection, dan pengawasan manusia pada sistem AI, beserta praktik pengamanannya.',
                'content_md'       => <<<'MD'
## Risiko Tidak Berhenti di Akurasi

Model yang akurat secara statistik belum tentu aman. Sistem AI bisa memperkuat bias, membocorkan data, atau dieksploitasi melalui input yang dirancang khusus.

## Empat Risiko Utama

### Bias dan Keadilan

Data training membawa pola historis. Jika data tidak seimbang, keluaran model bisa merugikan kelompok tertentu. Evaluasi bias perlu dilakukan pada konteks penggunaan, bukan hanya pada benchmark umum.

### Privasi

Data pelanggan tidak boleh masuk ke prompt atau log tanpa kontrol. Terapkan minimisasi data, redaksi, dan masa simpan yang jelas.

### Prompt Injection

Konten dari internet atau dokumen pengguna bisa berisi instruksi yang mencoba membajak perilaku model. Pisahkan instruksi sistem dari konten yang tidak tepercaya, dan jangan biarkan model mengeksekusi tool berbahaya berdasarkan teks mentah.

### Kurangnya Pengawasan

Semakin otomatis sebuah sistem, semakin penting mekanisme persetujuan untuk tindakan berisiko. Log yang bisa diaudit dan tombol berhenti bukan fitur tambahan, melainkan bagian dari desain.

## Praktik Pengamanan

- Gunakan allowlist untuk tool dan domain.
- Validasi serta batasi input pengguna.
- Simpan log keputusan dan pemanggilan tool.
- Uji dengan red team sebelum peluncuran.
- Sediakan jalur eskalasi ke manusia.

AI yang berguna adalah AI yang risikonya dipahami dan dikelola, bukan yang paling cepat diluncurkan.
MD,
            ],
        ];
    }
}

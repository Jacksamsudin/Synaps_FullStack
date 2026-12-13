
# Rancangan Integrasi AI pada Aplikasi Synaps

## 1. Deskripsi Fitur

Fitur AI yang akan dikembangkan adalah AI Task Composer.

Fitur ini membantu mahasiswa mengubah deskripsi tugas menggunakan bahasa sehari-hari menjadi informasi tugas yang terstruktur.

Pengguna dapat menuliskan deskripsi seperti:

"Saya harus membuat laporan praktikum basis data, dikumpulkan Jumat depan, prioritas tinggi."

AI akan membantu menghasilkan informasi:
- Judul tugas
- Deskripsi tugas
- Mata kuliah
- Deadline
- Prioritas

Hasil AI akan dimasukkan ke formulir tambah tugas sebagai draf yang masih dapat diedit oleh pengguna.

## 2. Arsitektur Integrasi AI

Alur komunikasi sistem:

1. Pengguna memasukkan deskripsi tugas melalui frontend React.
2. Frontend mengirimkan permintaan ke endpoint POST /ai/parse-task dengan JWT.
3. Backend NestJS memeriksa autentikasi dan memvalidasi input menggunakan DTO.
4. Backend mengambil API key dari environment variable.
5. Backend mengirimkan prompt ke Groq API.
6. Groq mengembalikan hasil dalam format JSON.
7. Backend melakukan normalisasi output menggunakan fungsi normalize().
8. Backend mengirimkan hasil terstruktur ke frontend.
9. Frontend mengisi formulir sebagai draf.
10. Pengguna memeriksa hasil dan menekan tombol Simpan.
11. Data dikirim ke endpoint POST /tasks dan disimpan ke database PostgreSQL.

## 3. Diagram Arsitektur

Frontend React
    |
    | POST /ai/parse-task + JWT
    v
Backend NestJS
    |
    | JWT Guard
    | Validasi DTO
    | Membaca API key dari .env
    v
Groq API
    |
    | Respons JSON
    v
Backend NestJS
    |
    | normalize()
    | Validasi setiap field
    v
Frontend React
    |
    | Mengisi form sebagai draf
    v
Pengguna memeriksa dan mengonfirmasi
    |
    | POST /tasks
    v
Database PostgreSQL

## 4. Trust Boundary

Trust boundary digunakan untuk membedakan lingkungan yang tidak tepercaya dengan lingkungan backend.

Lingkungan tidak tepercaya:
- Browser pengguna.
- Frontend React.
- Input teks dari pengguna.
- Output mentah dari model AI.

Lingkungan backend:
- NestJS.
- JWT Guard.
- DTO untuk validasi input.
- Fungsi normalize() untuk validasi output.
- Environment variable untuk menyimpan API key.

API key Groq hanya disimpan pada file .env di direktori backend dan tidak pernah dikirim ke frontend.

Output AI dianggap sebagai data yang belum tepercaya sehingga harus diperiksa sebelum diteruskan ke frontend.

## 5. Input dan Output AI

Input berupa teks bebas berbahasa Indonesia.

Output AI disesuaikan dengan struktur formulir Synaps:

- title: judul tugas.
- description: deskripsi tugas.
- course: mata kuliah.
- deadline: tanggal pengumpulan dengan format YYYY-MM-DD.
- priority: Rendah, Sedang, atau Tinggi.

Status awal tugas tetap menggunakan nilai Belum Selesai.

Informasi yang tidak disebutkan atau tidak dapat dipastikan oleh AI tidak boleh dikarang. Nilai yang tidak valid akan menggunakan fallback yang ditentukan backend.

## 6. Human-in-the-Loop

AI hanya berfungsi membantu mengisi formulir tugas.

Pengguna tetap memiliki kendali untuk memeriksa, mengubah, dan melengkapi informasi yang dihasilkan AI.

Data tidak akan langsung disimpan ke database. Penyimpanan hanya dilakukan ketika pengguna menekan tombol Simpan tugas.

Pendekatan ini diterapkan untuk mengurangi risiko kesalahan informasi dari model AI yang langsung tersimpan ke database.

## 7. Keamanan Sistem

Beberapa risiko yang diperhatikan:

1. Prompt Injection: mitigasi melalui system prompt, batas input, dan validasi output.
2. Sensitive Information Disclosure: API key disimpan di environment variable backend.
3. Improper Output Handling: hasil AI diperiksa melalui normalize().
4. Unbounded Consumption: penggunaan autentikasi dan rate limiting untuk membatasi permintaan AI.

## 8. Keputusan Desain

Keputusan desain utama adalah menggunakan pendekatan Human-in-the-Loop.

AI bertugas membantu mahasiswa menyusun informasi tugas, sedangkan pengguna tetap bertanggung jawab untuk memeriksa dan mengonfirmasi data sebelum disimpan.

Pendekatan ini dipilih agar kesalahan yang dihasilkan AI tidak langsung memengaruhi data tugas di database.

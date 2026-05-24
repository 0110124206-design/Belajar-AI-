export interface PresetMaterial {
  title: string;
  category: string;
  source: string;
  text: string;
  description: string;
  estimatedReadTime: string;
}

export const PRESET_MATERIALS: PresetMaterial[] = [
  {
    title: "Sistem Terdistribusi: Konsensus Raft",
    category: "Teknik Informatika",
    source: "Slide Kuliah Semester 6",
    description: "Belajar bagaimana node-node dalam cluster saling sepakat tanpa rusuh!",
    estimatedReadTime: "Sekitar 3 menit baca",
    text: `Konsensus Raft adalah algoritma yang digunakan untuk mengelola log tereplikasi dalam sistem terdistribusi. Tujuan utamanya adalah kemudahan pemahaman dibandingkan dengan Paxos yang super rumit.

Raft membagi waktu menjadi 'term' (periode) yang bertindak sebagai jam logis, ditandai dengan angka integer yang terus meningkat. Setiap term dimulai dengan pemilihan leader baru.

Node dalam cluster Raft selalu berada dalam salah satu dari tiga state (keadaan) berikut:
1. Leader: Menangani semua request klien, mengelola replikasi log, dan mengirimkan heartbeat secara periodik untuk mempertahankan kekuasaannya.
2. Follower: Pasif, hanya merespon request dari leader dan candidate. Jika tidak menerima heartbeat dalam jangka waktu tertentu (election timeout), follower akan berubah menjadi candidate.
3. Candidate: Digunakan untuk memilih leader baru. Node akan meminta vote (dukungan) ke node lain dalam cluster.

Untuk mencapai konsensus, sebuah keputusan harus disetujui oleh mayoritas node dalam cluster (quorum). Misalnya, dalam klaster dengan 5 node, quorum minimal adalah 3 node. Keputusan yang telah mencapai quorum ini disebut 'committed' dan dijamin aman serta konsisten di seluruh cluster.`
  },
  {
    title: "Struktur Data: Binary Search Tree (BST)",
    category: "Algoritma & Pemrograman",
    source: "Diktat Kuliah Semester 2",
    description: "Metode andalan mencari data secepat kilat dengan konsep pohon biner bersyarat.",
    estimatedReadTime: "Sekitar 2 menit baca",
    text: `Binary Search Tree (BST) atau Pohon Pencarian Biner adalah struktur data berbasis pohon biner yang memiliki sifat atau aturan khusus sebagai berikut:

- Sub-pohon sebelah kiri (left subtree) dari sebuah node hanya boleh berisi node-node dengan nilai kunci yang LEBIH KECIL daripada nilai kunci node induk tersebut.
- Sub-pohon sebelah kanan (right subtree) dari sebuah node hanya boleh berisi node-node dengan nilai kunci yang LEBIH BESAR daripada nilai kunci node induk tersebut.
- Sub-pohon kiri dan kanan masing-masing harus merupakan Binary Search Tree juga.
- Tidak boleh ada nilai duplikat (kunci unik).

Keunggulan utama dari BST adalah efisiensi operasi pencarian (lookup), penyisipan (insertion), dan penghapusan (deletion). Pada kondisi seimbang (balanced tree), kompleksitas waktu untuk operasi-operasi tersebut adalah O(log n), di mana n adalah jumlah elemen dalam pohon.

Namun, jika pohon tidak seimbang dan memanjang ke satu arah seperti linked list (skewed tree), efisiensinya akan merosot tajam menjadi O(n), yang merupakan skenario terburuk.`
  },
  {
    title: "Bahasa Indonesia: Teknik Membaca Memindai (Scanning)",
    category: "Metodologi Studi",
    source: "Buku Bahasa Indonesia Akademik",
    description: "Rahasia membaca cepat buat nemuin info penting di tumpukan teks kuliah tanpa pusing.",
    estimatedReadTime: "Sekitar 1.5 menit baca",
    text: `Membaca memindai atau sering disebut scanning adalah teknik membaca cepat untuk menemukan informasi spesifik dalam sebuah teks tanpa harus membaca keseluruhan kalimat.

Tujuan utama scanning adalah melompati bagian-bagian yang tidak relevan dan langsung mengarahkan mata pada detail penting yang dicari, seperti angka, tanggal, nama orang, kata asing, atau istilah ilmiah tertentu.

Langkah-langkah melakukan scanning yang efektif:
1. Tentukan kata kunci atau informasi spesifik yang ingin dicari (misalnya mencari tahun kemerdekaan, cari angka '1945').
2. Gerakkan mata secara meluncur (skimming eyes) dari atas ke bawah halaman secara cepat, seringkali membentuk pola huruf 'S' atau 'Z'.
3. Abaikan kata-kata sambung atau paragraf penjelas yang tidak memuat kata kunci.
4. Ketika mata menangkap kata kunci, perlambat kecepatan baca dan pahami kalimat utuh di sekitar kata kunci tersebut untuk memverifikasi kebenaran informasi.

Teknik scanning sangat berbeda dengan skimming (membaca sekilas). Skimming bertujuan untuk mendapatkan ide pokok atau gambaran umum dari suatu teks, sedangkan scanning murni mencari informasi mendalam yang spesifik.`
  }
];

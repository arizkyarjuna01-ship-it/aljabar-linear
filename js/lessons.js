/* Materi pelajaran: diringkas dari slide LA 12–15 (Dr. Andreas Jodhinata, Linear Algebra IMT01503103) */
var LESSONS = [
  {
    id: 'vec',
    week: 12,
    title: 'Konsep Vektor',
    emoji: '🏹',
    color: '#6c5ce7',
    konsep: 'Vektor adalah objek yang punya <b>panjang (magnitudo)</b> dan <b>arah</b>. Ia bisa digambar sebagai panah, dan bisa dijumlahkan atau dikali bilangan biasa (skalar).',
    analogi: 'Bayangkan kamu jalan 3 langkah ke timur lalu 4 langkah ke utara. Jarak lurus dari titik awal ke tempatmu sekarang punya <b>panjang</b> dan <b>arah</b> tertentu, itulah vektor. Dengan aplikasi peta, instruksi "5 km, arah timur laut" juga vektor.',
    langkah: [
      {
        judul: '1. Mengapa vektor penting?',
        isi: 'Banyak besaran di dunia nyata butuh <b>dua informasi</b>: seberapa besar dan ke mana. Contohnya kecepatan angin, gaya dorong, atau pergeseran. Di machine learning, satu data juga sering disimpan sebagai vektor fitur.',
      },
      {
        judul: '2. Representasi geometris',
        isi: 'Vektor digambar sebagai <b>ruas garis berarah</b>. Titik awal disebut <i>ekor</i> (tail) dan titik ujung panah disebut <i>kepala</i> (head). Jika vektor berawal di A dan berakhir di B, ditulis $\\vec v=\\overrightarrow{AB}$.',
      },
      {
        judul: '3. Vektor ekuivalen dan vektor nol',
        isi: 'Dua vektor disebut <b>ekuivalen</b> jika panjang dan arahnya sama, meskipun posisinya berbeda. Vektor yang titik awal dan ujungnya berimpit disebut <b>vektor nol</b>, ditulis $\\vec 0$.',
      },
      {
        judul: '4. Komponen vektor pada bidang (ℝ²)',
        isi: 'Vektor posisi dari titik asal $O$ ke titik $A(x,y)$ ditulis $\\vec a=\\overrightarrow{OA}=(a_1,a_2)$, dengan $a_1,a_2$ disebut elemen vektor. Untuk titik awal bukan $O$: komponen $\\overrightarrow{AB}=(x_B-x_A,\\ y_B-y_A)$.',
      },
      {
        judul: '5. Penjumlahan dan pengurangan',
        isi: 'Jumlahkan komponen yang seletak: $\\vec a+\\vec b=(a_1+b_1,\\ a_2+b_2)$. Pengurangan: $\\vec a-\\vec b=(a_1-b_1,\\ a_2-b_2)$. Secara gambar, $\\vec a+\\vec b$ adalah menyambung ekor $\\vec b$ ke kepala $\\vec a$.',
      },
      {
        judul: '6. Perkalian dengan skalar',
        isi: 'Jika $k$ bilangan real, maka $k\\vec a=(ka_1,\\ ka_2)$. Untuk $k>0$ arahnya sama dan panjangnya $k$ kali. Untuk $k<0$ arahnya berlawanan.',
      },
      {
        judul: '7. Kombinasi linear',
        isi: 'Bentuk $c_1\\vec u+c_2\\vec v+\\cdots$ disebut <b>kombinasi linear</b>, dengan $c_1, c_2, \\dots$ sebagai koefisien. Hampir semua konsep aljabar linear dibangun dari sini.',
      },
      {
        judul: '8. Norma (panjang) dan jarak',
        isi: 'Norma dihitung dengan Pythagoras: $\\|\\vec a\\|=\\sqrt{a_1^2+a_2^2}$ di ℝ², dan $\\|\\vec a\\|=\\sqrt{a_1^2+a_2^2+a_3^2}$ di ℝ³. Jarak antara titik $A$ dan $B$ adalah $|AB|=\\|\\overrightarrow{AB}\\|$.',
      },
      {
        judul: '9. Vektor satuan',
        isi: 'Vektor satuan punya norma 1. Vektor satuan searah $\\vec a$ adalah $\\hat a=\\dfrac{\\vec a}{\\|\\vec a\\|}$. Vektor satuan standar di ℝ² adalah $\\hat i=(1,0)$ dan $\\hat j=(0,1)$.',
      },
    ],
    contoh: [
      {
        soal: 'Diketahui $\\vec a=(3,4)$ dan $\\vec b=(1,-2)$. Hitung $\\vec a+\\vec b$ dan $\\|\\vec a\\|$.',
        solusi: '$\\vec a+\\vec b=(4,2)$. $\\|\\vec a\\|=\\sqrt{3^2+4^2}=\\sqrt{25}=5$.',
      },
    ],
    kuis: [
      {
        q: 'Jika $\\vec a=(6,8)$, berapa $\\|\\vec a\\|$?',
        pilihan: ['5', '10', '14', '100'],
        jawaban: 1,
        expl: '$\\sqrt{6^2+8^2}=\\sqrt{100}=10$.',
      },
      {
        q: 'Dua vektor ekuivalen berarti…',
        pilihan: ['Posisinya sama', 'Panjang dan arahnya sama', 'Komponennya nol', 'Hasil kalinya 0'],
        jawaban: 1,
        expl: 'Ekuivalen hanya menuntut panjang dan arah yang sama. Posisi boleh berbeda.',
      },
    ],
  },
  {
    id: 'dot',
    week: 13,
    title: 'Dot Product',
    emoji: '✨',
    color: '#00b894',
    konsep: 'Dot product dua vektor menghasilkan <b>skalar (angka biasa)</b>, bukan vektor. Ia mengukur seberapa searah dua vektor dan bisa dipakai untuk mencari sudut serta proyeksi.',
    analogi: 'Bayangkan kamu menarik koper dengan tali. Yang benar-benar menggerakkan koper ke depan hanyalah komponen gaya yang searah jalan. Bagian yang menyamping tidak membantu. Dot product menghitung "seberapa banyak tarikanmu searah dengan jalan".',
    langkah: [
      {
        judul: '1. Definisi (koordinat)',
        isi: 'Untuk $\\vec a=(a_1,a_2)$ dan $\\vec b=(b_1,b_2)$: $\\vec a\\cdot\\vec b=a_1b_1+a_2b_2$. Di ℝ³ cukup tambahkan suku ketiga.',
      },
      {
        judul: '2. Rumus geometris (dari aturan cosinus)',
        isi: 'Dari aturan cosinus, $\\|\\vec b-\\vec c\\|^2=\\|\\vec b\\|^2+\\|\\vec c\\|^2-2\\|\\vec b\\|\\|\\vec c\\|\\cos\\alpha$. Dengan menjabarkan ruas kiri, diperoleh $\\vec b\\cdot\\vec c=\\|\\vec b\\|\\|\\vec c\\|\\cos\\alpha$.',
      },
      {
        judul: '3. Sudut antara dua vektor',
        isi: 'Dari rumus di atas: $\\cos\\alpha=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec a\\|\\|\\vec b\\|}$. Jadi sudut dicari dengan $\\alpha=\\arccos(\\cdot)$. Jika $\\vec a\\cdot\\vec b=0$ maka kedua vektor <b>ortogonal (tegak lurus)</b>.',
      },
      {
        judul: '4. Sifat-sifat dot product',
        isi: '(1) $\\vec a\\cdot\\vec b=\\vec b\\cdot\\vec a$ (komutatif). (2) $\\vec a\\cdot(\\vec b+\\vec c)=\\vec a\\cdot\\vec b+\\vec a\\cdot\\vec c$ (distributif). (3) $(k\\vec a)\\cdot\\vec b=k(\\vec a\\cdot\\vec b)$. (4) $\\vec a\\cdot\\vec a=\\|\\vec a\\|^2$.',
      },
      {
        judul: '5. Proyeksi skalar dan vektor',
        isi: 'Skalar proyeksi $\\vec a$ pada $\\vec b$: $\\text{comp}_{\\vec b}\\vec a=\\dfrac{\\vec a\\cdot\\vec b}{\\|\\vec b\\|}$. Vektor proyeksinya: $\\text{proj}_{\\vec b}\\vec a=\\dfrac{\\vec a\\cdot\\vec b}{\\vec b\\cdot\\vec b}\\,\\vec b$.',
      },
    ],
    contoh: [
      {
        soal: 'Diketahui $\\vec a=(2,1)$ dan $\\vec b=(1,3)$. Hitung $\\vec a\\cdot\\vec b$ dan sudut antara keduanya.',
        solusi: '$\\vec a\\cdot\\vec b=2\\cdot1+1\\cdot3=5$. $\\|\\vec a\\|=\\sqrt5$, $\\|\\vec b\\|=\\sqrt{10}$. $\\cos\\alpha=\\dfrac{5}{\\sqrt{50}}\\approx0{,}707$, sehingga $\\alpha\\approx45^\\circ$.',
      },
    ],
    kuis: [
      {
        q: 'Hasil dari $(1,2)\\cdot(3,-1)$ adalah…',
        pilihan: ['1', '3', '5', '-1'],
        jawaban: 0,
        expl: '$1\\cdot3+2\\cdot(-1)=3-2=1$.',
      },
      {
        q: 'Kapan dua vektor tak nol disebut tegak lurus?',
        pilihan: ['Jika dot product-nya 1', 'Jika dot product-nya 0', 'Jika normanya sama', 'Jika salah satunya vektor satuan'],
        jawaban: 1,
        expl: 'Tegak lurus berarti $\\cos 90^\\circ=0$, sehingga dot product-nya nol.',
      },
    ],
  },
  {
    id: 'cross',
    week: 14,
    title: 'Cross Product',
    emoji: '🧲',
    color: '#e17055',
    konsep: 'Cross product dua vektor di ℝ³ menghasilkan <b>vektor baru</b> yang tegak lurus keduanya. Panjangnya sama dengan luas jajar genjang yang dibentuk kedua vektor.',
    analogi: 'Pikirkan roda gigi atau baling-baling kipas. Putaran terjadi di satu sumbu yang tegak lurus bidang tempat dua "dorongan" bekerja. Arah sumbu itu ditentukan aturan tangan kanan, dan cross product memberi vektor sumbu tersebut.',
    langkah: [
      {
        judul: '1. Hasilnya vektor, dan arahnya penting',
        isi: 'Berbeda dengan dot product, cross product menghasilkan vektor. Karena itu arahnya harus benar. Cross product hanya didefinisikan di ℝ³ (atau dari dua vektor 2D yang diberi komponen $z=0$).',
      },
      {
        judul: '2. Aturan tangan kanan',
        isi: 'Arahkan jari telunjuk ke $\\vec a$, jari tengah ke $\\vec b$, lalu ibu jari menunjuk arah $\\vec a\\times\\vec b$. Akibatnya $\\vec b\\times\\vec a=-(\\vec a\\times\\vec b)$.',
      },
      {
        judul: '3. Rumus besar (panjang)',
        isi: '$\\|\\vec a\\times\\vec b\\|=\\|\\vec a\\|\\|\\vec b\\|\\sin\\alpha$, dengan $\\alpha$ sudut antara keduanya. Hasil ini dipakai untuk menghitung luas jajar genjang: $\\text{Luas}=\\|\\vec a\\times\\vec b\\|$.',
      },
      {
        judul: '4. Rumus determinan (Sarrus)',
        isi: 'Jika $\\vec a=a_1\\hat i+a_2\\hat j+a_3\\hat k$ dan $\\vec b=b_1\\hat i+b_2\\hat j+b_3\\hat k$, maka\n$\\vec a\\times\\vec b=\\begin{vmatrix}\\hat i&\\hat j&\\hat k\\\\a_1&a_2&a_3\\\\b_1&b_2&b_3\\end{vmatrix}=(a_2b_3-a_3b_2,\\ a_3b_1-a_1b_3,\\ a_1b_2-a_2b_1)$.',
      },
      {
        judul: '5. Luas segitiga dan volume',
        isi: 'Luas segitiga yang dibentuk dua sisi $\\vec a,\\vec b$: $\\tfrac12\\|\\vec a\\times\\vec b\\|$. Volume paralelepipedum dari tiga vektor: $|\\vec a\\cdot(\\vec b\\times\\vec c)|$.',
      },
    ],
    contoh: [
      {
        soal: 'Diketahui $\\vec a=(2,-1,3)$ dan $\\vec b=(1,2,-2)$. Hitung $\\vec a\\times\\vec b$.',
        solusi: '$(a_2b_3-a_3b_2,\\ a_3b_1-a_1b_3,\\ a_1b_2-a_2b_1)=((-1)(-2)-3\\cdot2,\\ 3\\cdot1-2(-2),\\ 2\\cdot2-(-1)\\cdot1)=(-4,\\ 7,\\ 5)$.',
      },
    ],
    kuis: [
      {
        q: 'Jika $\\|\\vec a\\|=4$, $\\|\\vec b\\|=5$, dan sudut $30^\\circ$, maka $\\|\\vec a\\times\\vec b\\|=$…',
        pilihan: ['10', '17,32', '20', '5'],
        jawaban: 0,
        expl: '$4\\cdot5\\cdot\\sin30^\\circ=20\\cdot0{,}5=10$.',
      },
      {
        q: 'Cross product $\\vec a\\times\\vec b$ menghasilkan…',
        pilihan: ['Skalar', 'Vektor yang tegak lurus keduanya', 'Vektor yang sejajar $\\vec a$', 'Matriks 2×2'],
        jawaban: 1,
        expl: 'Hasilnya vektor baru yang tegak lurus $\\vec a$ dan $\\vec b$.',
      },
    ],
  },
  {
    id: 'eig',
    week: 15,
    title: 'Nilai & Vektor Eigen',
    emoji: '🌀',
    color: '#fd79a8',
    konsep: 'Vektor eigen dari matriks persegi $A$ adalah vektor yang <b>arahnya tidak berubah</b> ketika dikalikan $A$; ia hanya diperpanjang atau diperpendek dengan faktor $\\lambda$ (nilai eigen).',
    analogi: 'Bayangkan karet yang ditarik dari dua arah. Sebagian garis di karet tetap pada arah semula dan hanya memanjang, dan garis itulah "sumbu" transformasinya. Garis-garis itu adalah vektor eigen, dan faktor peregangannya adalah nilai eigen.',
    langkah: [
      {
        judul: '1. Persamaan dasar',
        isi: 'Vektor eigen memenuhi $A\\vec x=\\lambda\\vec x$ dengan $\\vec x\\neq\\vec 0$. Di sini $A$ matriks persegi, $\\vec x$ vektor yang dicari, dan $\\lambda$ skalar yang dicari.',
      },
      {
        judul: '2. Ubah menjadi sistem homogen',
        isi: 'Pindahkan ruas: $A\\vec x-\\lambda I\\vec x=\\vec 0$, sehingga $(A-\\lambda I)\\vec x=\\vec 0$. Karena $\\vec x\\neq\\vec 0$, syarat agar sistem ini punya solusi tak nol adalah $\\det(A-\\lambda I)=0$.',
      },
      {
        judul: '3. Cari nilai eigen (persamaan karakteristik)',
        isi: 'Selesaikan $\\det(A-\\lambda I)=0$. Untuk matriks 2×2: $\\lambda^2-(a+d)\\lambda+(ad-bc)=0$. Jumlah akarnya sama dengan trace, dan hasil kalinya sama dengan determinan.',
      },
      {
        judul: '4. Cari vektor eigen',
        isi: 'Untuk setiap $\\lambda$, substitusi ke $(A-\\lambda I)\\vec x=\\vec 0$ lalu selesaikan dengan eliminasi Gauss-Jordan. Hasilnya berupa kelipatan sebuah vektor, dan kita pilih satu representasinya.',
      },
      {
        judul: '5. Contoh lengkap',
        isi: 'Untuk $A=\\begin{pmatrix}-5&2\\\\2&-2\\end{pmatrix}$: $\\lambda^2+7\\lambda+6=0$ sehingga $(\\lambda+1)(\\lambda+6)=0$, jadi $\\lambda_1=-1$ dan $\\lambda_2=-6$. Untuk $\\lambda_1=-1$ diperoleh $\\vec x=(1,2)$; untuk $\\lambda_2=-6$ diperoleh $\\vec x=(-2,1)$.',
      },
    ],
    contoh: [
      {
        soal: 'Cari nilai eigen dari $A=\\begin{pmatrix}2&1\\\\1&2\\end{pmatrix}$.',
        solusi: '$\\det(A-\\lambda I)=(2-\\lambda)^2-1=0$, sehingga $\\lambda=1$ atau $\\lambda=3$.',
      },
    ],
    kuis: [
      {
        q: 'Jika $A\\vec x=\\lambda\\vec x$, apa yang terjadi pada $\\vec x$ ketika dikalikan $A$?',
        pilihan: ['Berubah arah sepenuhnya', 'Tetap searah, hanya diskalakan', 'Menjadi nol', 'Menjadi matriks'],
        jawaban: 1,
        expl: 'Vektor eigen tetap searah. Hanya panjangnya berubah sebesar faktor $\\lambda$.',
      },
      {
        q: 'Berapa nilai eigen dari $\\begin{pmatrix}3&0\\\\0&5\\end{pmatrix}$?',
        pilihan: ['3 dan 5', '0 dan 8', '1 dan 15', '-3 dan -5'],
        jawaban: 0,
        expl: 'Matriks diagonal: nilai eigen adalah elemen diagonalnya, yaitu 3 dan 5.',
      },
    ],
  },
];

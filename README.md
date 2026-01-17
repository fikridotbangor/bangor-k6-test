# K6 Load Testing - Burger Bangor Indonesia API

Repository ini berisi kumpulan load test scripts menggunakan K6 untuk menguji performa dan stabilitas API Burger Bangor Indonesia.

## 📁 Struktur Folder

```
burgerbangorindonesia-k6/
├── API-LIST/              # Dokumentasi API endpoints
│   ├── api-list.md       # Daftar lengkap semua API endpoints
│   ├── bangor-products.md # Contoh response products API
│   └── bangor-blogs.md   # Contoh response blogs API
│
├── tests/                 # K6 test scripts
│   ├── api-list-load-test.js    # Comprehensive multi-endpoint load test
│   ├── step-load-test.js        # Step load test untuk health endpoint
│   ├── load-test-burger.js      # Load test untuk website landing page
│   └── test-20-users.js         # Simple load test dengan 20 users
│
├── reports/              # Laporan hasil testing
│   ├── LAPORAN-API-LIST-LOAD-TEST.md          # Laporan test pertama
│   ├── LAPORAN-API-LIST-LOAD-TEST-TEST-2.md   # Laporan test kedua (improved)
│   ├── LAPORAN-STEP-LOAD-TEST.md              # Laporan step load test
│   ├── LAPORAN-LOAD-TEST.md                   # Laporan load test umum
│   ├── LAPORAN-KESIMPULAN-GABUNGAN.md         # Laporan kesimpulan gabungan
│   ├── KESIMPULAN-API-LIST-TEST.md            # Kesimpulan test pertama
│   └── KESIMPULAN-API-LIST-TEST-2.md          # Kesimpulan test kedua
│
└── README.md             # Dokumentasi ini
```

## 🚀 Quick Start

### Prerequisites

1. Install K6:
   ```bash
   # macOS
   brew install k6
   
   # Linux
   sudo gpg -k
   sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
   echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
   sudo apt-get update
   sudo apt-get install k6
   
   # Windows (via Chocolatey)
   choco install k6
   ```

2. Verify installation:
   ```bash
   k6 version
   ```

### Menjalankan Test

```bash
# Masuk ke folder tests
cd tests

# Jalankan comprehensive API load test
k6 run api-list-load-test.js

# Jalankan step load test untuk health endpoint
k6 run step-load-test.js

# Jalankan load test untuk website
k6 run load-test-burger.js

# Jalankan simple test dengan 20 users
k6 run test-20-users.js
```

## 📝 Deskripsi Test Scripts

### 1. `api-list-load-test.js` ⭐ **Recommended**

**Deskripsi:** Comprehensive load test yang menguji multiple API endpoints dengan berbagai skenario.

**Fitur:**
- ✅ 8 skenario berbeda (Health Check, Products, Blogs, Search, Sitemap, dll)
- ✅ Rate limit detection dan handling
- ✅ Improved error handling dan response validation
- ✅ Weighted scenario distribution untuk simulasi user behavior yang realistis
- ✅ Custom metrics untuk tracking rate limiting dan response time

**Konfigurasi:**
- **Durasi:** 8 menit
- **Max VUs:** 200 users
- **Stages:** Step load (10 → 50 → 100 → 200 users)
- **Thresholds:**
  - Error rate < 5%
  - Response time p95 < 2s
  - Response time p99 < 5s
  - Rate limit < 10%

**Endpoints yang Diuji:**
- `GET /api/v1/health`
- `GET /api/v1/sites`
- `GET /api/v1/sites/{site}/products`
- `GET /api/v1/sites/{site}/blogs`
- `GET /api/v1/sites/{site}/product-categories`
- `GET /api/v1/sites/{site}/blog-categories`
- `GET /api/v1/sites/{site}/products/{id}`
- `GET /api/v1/sites/{site}/blogs/{id}`
- `GET /api/v1/sites/{site}/products/{id}/similar`
- `GET /api/v1/sites/{site}/products?q=burger` (search)
- `GET /api/v1/sites/{site}/blogs?q=tips` (search)
- `GET /api/v1/sites/{site}/tags`
- `GET /api/v1/sites/{site}/blogs-authors`
- `GET /api/v1/sites/{site}/*-sitemap` (4 sitemap endpoints)

**Cara Menjalankan:**
```bash
cd tests
k6 run api-list-load-test.js
```

---

### 2. `step-load-test.js`

**Deskripsi:** Step load test untuk health check endpoint dengan peningkatan beban bertahap.

**Fitur:**
- ✅ Simple dan focused test
- ✅ Step load pattern (10 → 50 → 100 → 200 users)
- ✅ Basic error checking

**Konfigurasi:**
- **Durasi:** 5 menit
- **Max VUs:** 200 users
- **Endpoint:** `GET /api/v1/health`
- **Thresholds:**
  - Error rate < 1%
  - Response time p95 < 1s

**Cara Menjalankan:**
```bash
cd tests
k6 run step-load-test.js
```

---

### 3. `load-test-burger.js`

**Deskripsi:** Load test untuk website landing page (bukan API).

**Fitur:**
- ✅ Test untuk website frontend
- ✅ Constant load pattern (200 users selama 4 menit)

**Konfigurasi:**
- **Durasi:** 5 menit
- **Max VUs:** 200 users
- **Endpoint:** `https://develop.burgerbangorindonesia.com/`
- **Thresholds:**
  - Error rate < 1%
  - Response time p95 < 1s

**Cara Menjalankan:**
```bash
cd tests
k6 run load-test-burger.js
```

---

### 4. `test-20-users.js`

**Deskripsi:** Simple load test dengan 20 concurrent users untuk quick testing.

**Fitur:**
- ✅ Simple dan cepat
- ✅ Cocok untuk quick smoke test
- ✅ Low load testing

**Konfigurasi:**
- **Durasi:** 5 menit
- **Max VUs:** 20 users
- **Endpoint:** `GET /api/v1/health`
- **Thresholds:**
  - Error rate < 1%
  - Response time p95 < 500ms

**Cara Menjalankan:**
```bash
cd tests
k6 run test-20-users.js
```

---

## 📊 Laporan Hasil Testing

### Test History

#### Test 1 - Initial Comprehensive Test
- **File:** `reports/LAPORAN-API-LIST-LOAD-TEST.md`
- **Kesimpulan:** `reports/KESIMPULAN-API-LIST-TEST.md`
- **Status:** ❌ Critical Issues Found
- **Error Rate:** 58.37%
- **Temuan:** Banyak endpoint gagal, rate limiting tidak terdeteksi

#### Test 2 - Improved Test Script
- **File:** `reports/LAPORAN-API-LIST-LOAD-TEST-TEST-2.md`
- **Kesimpulan:** `reports/KESIMPULAN-API-LIST-TEST-2.md`
- **Status:** ✅ Significant Improvement
- **Error Rate:** 11.13% (improvement 81%)
- **Temuan:** Semua endpoint berhasil 100%, rate limiting terdeteksi

### Summary Results

| Metrik | Test 1 | Test 2 | Improvement |
|--------|--------|--------|-------------|
| Error Rate | 58.37% | 11.13% | **-81%** ✅ |
| Success Rate | 41.63% | 88.87% | **+113%** ✅ |
| Checks Success | 38.84% | 92.44% | **+138%** ✅ |
| Response Time (p99) | 2.26s | 3.4s | +50% (masih OK) |

### Key Findings

1. ✅ **API berfungsi dengan baik** - semua endpoint berhasil 100% setelah improved test script
2. ⚠️ **Rate limiting terlalu ketat** - perlu review dan adjustment
3. ⚠️ **Response validation** - beberapa checks masih perlu perbaikan
4. ✅ **Response time acceptable** - p99: 3.4s < 5s threshold

---

## 🔧 Customization

### Mengubah Konfigurasi Test

Edit file test di folder `tests/` untuk mengubah:
- Jumlah virtual users
- Durasi test
- Thresholds
- Endpoints yang diuji
- Scenario distribution

**Contoh: Mengubah jumlah users maksimum**
```javascript
// Di api-list-load-test.js
export const options = {
  stages: [
    { duration: '1m', target: 10 },
    { duration: '2m', target: 50 },
    { duration: '2m', target: 100 },
    { duration: '2m', target: 200 }, // Ubah ini
    { duration: '1m', target: 0 },
  ],
  // ...
};
```

### Menambahkan Endpoint Baru

Edit `api-list-load-test.js` dan tambahkan scenario baru:

```javascript
function scenarioNewEndpoint() {
  const { response, checks, isRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/new-endpoint`,
    null,
    'new-endpoint',
    'list'
  );
  
  if (!isRateLimited) {
    const check = check(response, checks);
    if (!check && response.status !== 429) {
      errorRate.add(1);
    }
  }
  
  sleep(1);
}
```

---

## 📈 Best Practices

1. **Mulai dengan test kecil** - Gunakan `test-20-users.js` untuk quick smoke test
2. **Gunakan step load** - Untuk mengidentifikasi breaking point secara gradual
3. **Monitor rate limiting** - Pastikan rate limiting tidak terlalu ketat
4. **Review laporan** - Setelah test, review laporan di folder `reports/`
5. **Iterate** - Lakukan multiple test runs untuk memverifikasi konsistensi

---

## 🐛 Troubleshooting

### Error: "Cannot find module 'k6'"
```bash
# Pastikan K6 sudah terinstall
k6 version

# Jika belum, install sesuai OS (lihat Prerequisites)
```

### Test terlalu lambat atau timeout
- Kurangi jumlah VUs
- Perpanjang durasi stages
- Check network connection
- Review rate limiting configuration di API

### Banyak rate limit errors
- Rate limiting terlalu ketat di API
- Gunakan multiple API keys jika tersedia
- Atau adjust rate limiting configuration di Laravel

---

## 📚 Resources

- [K6 Documentation](https://k6.io/docs/)
- [K6 JavaScript API](https://k6.io/docs/javascript-api/)
- [Load Testing Best Practices](https://k6.io/docs/test-types/load-testing/)

---

## 👥 Contributors

- **Fikri Nur Diega** - Test scripts & Reports

---

## 📄 License

Internal use only - Burger Bangor Indonesia

---

## 📞 Support

Untuk pertanyaan atau issue, silakan hubungi tim development.

---

**Last Updated:** 18 Januari 2025

# Laporan Load Test API Burger Bangor Indonesia

**Tanggal Test:** $(date)  
**File Test:** `test-20-users.js`  
**Durasi Test:** 5 menit  
**Metodologi:** K6 Load Testing

---

## 📋 Ringkasan Eksekutif

Load test telah dilakukan terhadap endpoint health check API Burger Bangor Indonesia dengan skenario 20 virtual users (VUs) secara simultan. Hasil test menunjukkan **kinerja yang sangat baik** dengan semua threshold yang ditetapkan berhasil terpenuhi.

---

## 🎯 Tujuan Test

Test ini dilakukan untuk:
- Mengukur kemampuan API dalam menangani beban 20 concurrent users
- Memverifikasi response time API tetap dalam batas yang dapat diterima
- Memastikan tingkat error tetap minimal (< 1%)
- Mengevaluasi stabilitas sistem selama periode beban berkelanjutan

---

## ⚙️ Konfigurasi Test

### Skenario Load
- **Ramp-up:** 30 detik (0 → 20 users)
- **Stabil:** 4 menit (20 users konstan)
- **Ramp-down:** 30 detik (20 → 0 users)
- **Total Durasi:** 5 menit

### Threshold yang Ditetapkan
- **Error Rate:** < 1% (`http_req_failed < 0.01`)
- **Response Time (p95):** < 500ms (`http_req_duration p(95) < 500ms`)

### Endpoint yang Diuji
- **URL:** `https://api.burgerbangorindonesia.id/api/v1/health`
- **Method:** GET
- **Check:** Status code 200

---

## 📊 Hasil Test

### ✅ Status Threshold

| Threshold | Target | Hasil Aktual | Status |
|-----------|--------|--------------|--------|
| Error Rate | < 1% | **0.00%** | ✅ **LULUS** |
| Response Time (p95) | < 500ms | **199.06ms** | ✅ **LULUS** |

### 📈 Metrik Performa

#### HTTP Requests
- **Total Requests:** 5,135 requests
- **Throughput:** 17.12 requests/detik
- **Success Rate:** 100% (5,135/5,135)
- **Error Rate:** 0.00% (0 errors)

#### Response Time
| Metrik | Nilai |
|--------|-------|
| **Rata-rata (avg)** | 55.22ms |
| **Minimum (min)** | 14.76ms |
| **Median (med)** | 30.16ms |
| **Maksimum (max)** | 795.12ms |
| **Percentile 90 (p90)** | 121.22ms |
| **Percentile 95 (p95)** | **199.06ms** |

#### Iterasi & Virtual Users
- **Total Iterasi:** 5,135 iterasi
- **Rata-rata Durasi Iterasi:** 1.05 detik
- **Virtual Users:** 1-20 VUs (sesuai skenario)
- **VUs Maksimum:** 20 VUs

#### Network
- **Data Diterima:** 2.3 MB (7.6 kB/s)
- **Data Dikirim:** 224 kB (745 B/s)

### ✅ Checks
- **Total Checks:** 5,135
- **Checks Berhasil:** 5,135 (100%)
- **Checks Gagal:** 0 (0%)
- **Status Check:** Semua request mengembalikan status code 200

---

## 📉 Analisis Performa

### Kekuatan Sistem

1. **Stabilitas Tinggi**
   - Tidak ada error selama 5 menit test berlangsung
   - 100% success rate menunjukkan sistem sangat stabil

2. **Response Time Excellent**
   - Rata-rata response time 55.22ms sangat cepat
   - p95 response time 199.06ms masih jauh di bawah threshold 500ms (60% lebih cepat)
   - Median 30.16ms menunjukkan sebagian besar request sangat cepat

3. **Throughput Konsisten**
   - Throughput stabil di 17.12 requests/detik
   - Tidak ada degradasi performa selama periode test

4. **Scalability Baik**
   - Sistem dapat menangani 20 concurrent users tanpa masalah
   - Tidak ada tanda-tanda bottleneck atau resource exhaustion

### Area yang Perlu Diperhatikan

1. **Outlier Response Time**
   - Response time maksimum mencapai 795.12ms (sekitar 14x dari rata-rata)
   - Meskipun masih dalam batas acceptable, perlu monitoring untuk memastikan ini tidak menjadi pattern

---

## 🎯 Kesimpulan untuk Atasan

### ✅ **SISTEM SIAP PRODUKSI**

Berdasarkan hasil load test yang telah dilakukan, dapat disimpulkan bahwa:

1. **API Burger Bangor Indonesia menunjukkan performa yang sangat baik** dan mampu menangani beban 20 concurrent users dengan sempurna.

2. **Semua kriteria performa telah terpenuhi:**
   - Error rate 0% (target: < 1%) ✅
   - Response time p95: 199.06ms (target: < 500ms) ✅
   - Success rate: 100% ✅

3. **Sistem stabil dan konsisten** selama periode test 5 menit tanpa degradasi performa.

4. **Rekomendasi:** Sistem dapat di-deploy ke produksi dengan confidence tinggi. Untuk beban yang lebih tinggi (misalnya 50+ users), disarankan untuk melakukan test tambahan guna memastikan skalabilitas sistem.

### 📌 Catatan Penting

- Test ini dilakukan pada endpoint health check yang relatif ringan
- Untuk test yang lebih komprehensif, disarankan melakukan load test pada endpoint-endpoint yang lebih kompleks (misalnya: order, payment, dll)
- Monitoring berkelanjutan diperlukan untuk memastikan performa tetap optimal di produksi

---

## 📝 Rekomendasi Tindak Lanjut

1. ✅ **Deploy ke Produksi** - Sistem siap untuk production deployment
2. 🔄 **Test Endpoint Lain** - Lakukan load test pada endpoint bisnis yang lebih kompleks
3. 📊 **Monitoring** - Implementasikan monitoring real-time untuk response time dan error rate
4. 🚀 **Stress Test** - Pertimbangkan untuk melakukan stress test dengan beban lebih tinggi (50-100 users) untuk mengetahui breaking point sistem

---

**Disusun oleh:** Fikri Nur Diega
**Status:** ✅ **APPROVED FOR PRODUCTION**

# Tests Directory

Folder ini berisi semua K6 load test scripts untuk API Burger Bangor Indonesia.

## 📁 File Structure

```
tests/
├── api-list-load-test.js    # ⭐ Comprehensive multi-endpoint test (Recommended)
├── step-load-test.js        # Step load test untuk health endpoint
├── load-test-burger.js      # Load test untuk website landing page
└── test-20-users.js         # Simple test dengan 20 users
```

## 🚀 Quick Start

```bash
# Jalankan comprehensive test (recommended)
k6 run api-list-load-test.js

# Jalankan step load test
k6 run step-load-test.js

# Jalankan website load test
k6 run load-test-burger.js

# Jalankan simple test
k6 run test-20-users.js
```

## 📝 Deskripsi File

### `api-list-load-test.js` ⭐
**Comprehensive load test dengan 8 skenario berbeda**
- Multiple endpoints testing
- Rate limit detection
- Improved error handling
- Weighted scenario distribution

### `step-load-test.js`
**Step load test untuk health endpoint**
- Simple focused test
- Step load pattern (10 → 50 → 100 → 200 users)

### `load-test-burger.js`
**Load test untuk website frontend**
- Test landing page
- Constant load (200 users)

### `test-20-users.js`
**Simple quick test**
- 20 concurrent users
- Quick smoke test

Lihat [README.md](../README.md) untuk dokumentasi lengkap.

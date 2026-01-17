# API List Documentation

Folder ini berisi dokumentasi API endpoints untuk Burger Bangor Indonesia.

## 📁 File Structure

```
API-LIST/
├── api-list.md          # Daftar lengkap semua API endpoints
├── bangor-products.md   # Contoh response products API
└── bangor-blogs.md      # Contoh response blogs API
```

## 📝 Deskripsi File

### `api-list.md`
**Daftar lengkap semua API endpoints**
- Public endpoints (high traffic)
- Authentication endpoints
- Search & listing endpoints
- Sitemap endpoints
- Write operations
- Authenticated endpoints

### `bangor-products.md`
**Contoh response products API**
- Product categories response structure
- Sample data format
- Meta information

### `bangor-blogs.md`
**Contoh response blogs API**
- Blogs listing response structure
- Sample data format
- Pagination information

## 🔗 Base URL

```
https://api.burgerbangorindonesia.id/api/v1
```

## 📚 Endpoint Categories

1. **Public Endpoints** - High traffic, no authentication required
2. **Authentication** - Login, register (rate limit: 100/min)
3. **Search & Listing** - Products, blogs, categories
4. **Sitemap** - High volume endpoints
5. **Write Operations** - POST, PUT operations (rate limit: 10/min untuk images)
6. **Authenticated** - Requires authentication

Lihat `api-list.md` untuk daftar lengkap endpoints.

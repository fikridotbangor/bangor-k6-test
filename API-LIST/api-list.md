### 1. Public endpoints (traffic tinggi)
- `GET /api/v1/health`
- `GET /api/v1/sites`
- `GET /api/v1/sites/{site:slug}`
- `GET /api/v1/sites/{site:slug}/blogs` (dengan filter: category, is_featured, status, tag, author, q, sort, limit, per_page)
- `GET /api/v1/sites/{site:slug}/blogs/{identifier}`
- `GET /api/v1/sites/{site:slug}/products` (dengan filter: category, is_featured, q, sort, limit, per_page)
- `GET /api/v1/sites/{site:slug}/products/{identifier}`
- `GET /api/v1/sites/{site:slug}/blog-categories`
- `GET /api/v1/sites/{site:slug}/product-categories`
- `GET /api/v1/sites/{site:slug}/tags`

### 2. Authentication endpoints
- `POST /api/v1/login` (rate limit: 100/min)
- `POST /api/v1/register` (rate limit: 100/min)

### 3. Search & listing endpoints
- `GET /api/v1/sites/{site:slug}/blogs-authors`
- `GET /api/v1/sites/{site:slug}/blogs-scheduled`
- `GET /api/v1/sites/{site:slug}/products/{identifier}/similar`
- `GET /api/v1/sites/{site:slug}/product-categories/{identifier}/products`

### 4. Sitemap endpoints (volume tinggi)
- `GET /api/v1/sites/{site:slug}/blogs-sitemap`
- `GET /api/v1/sites/{site:slug}/blog-categories-sitemap`
- `GET /api/v1/sites/{site:slug}/products-sitemap`
- `GET /api/v1/sites/{site:slug}/product-categories-sitemap`

### 5. Write operations (berat)
- `POST /api/v1/sites/{site:slug}/blogs`
- `PUT /api/v1/sites/{site:slug}/blogs/{identifier}`
- `POST /api/v1/sites/{site:slug}/products`
- `PUT /api/v1/sites/{site:slug}/products/{identifier}`
- `POST /api/v1/sites/{site:slug}/contact`
- `POST /api/v1/sites/{site:slug}/content-images` (rate limit: 10/min)

### 6. Authenticated endpoints (performa tinggi)
- `GET /api/v1/me`
- `GET /api/v1/users/{user}/permissions`
- `GET /api/v1/permissions`
- `GET /api/v1/roles`
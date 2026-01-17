import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const rateLimitRate = new Rate('rate_limited');
const responseTime = new Trend('response_time_custom');

// Base URL
const BASE_URL = 'https://api.burgerbangorindonesia.id/api/v1';
const SITE_SLUG = 'burger-bangor';

export const options = {
  stages: [
    { duration: '1m', target: 10 },   // Menit 1: Naik perlahan ke 10 user
    { duration: '2m', target: 50 },   // Menit 2-3: Naik ke 50 user
    { duration: '2m', target: 100 },  // Menit 4-5: Naik ke 100 user
    { duration: '2m', target: 200 },  // Menit 6-7: Naik ke 200 user
    { duration: '1m', target: 0 },   // Menit 8: Turun perlahan (Cool down)
  ],
  thresholds: {
    // Exclude 429 (rate limit) dari error count - lebih realistis
    http_req_failed: [{ threshold: 'rate<0.05', abortOnFail: false }], // 5% termasuk rate limit
    http_req_duration: ['p(95)<2000'],     // 95% respon harus di bawah 2 detik
    http_req_duration: ['p(99)<5000'],     // 99% respon harus di bawah 5 detik
    errors: ['rate<0.02'],                 // Actual errors < 2% (exclude rate limit)
    rate_limited: ['rate<0.10'],           // Rate limit < 10% acceptable
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Handle rate limit responses gracefully
 * @param {http.Response} response - HTTP response
 * @param {string} endpointName - Name of endpoint for logging
 * @returns {boolean} - true if rate limited, false otherwise
 */
function handleRateLimit(response, endpointName) {
  if (response.status === 429) {
    const retryAfter = parseInt(response.headers['Retry-After'] || '1');
    rateLimitRate.add(1);
    console.warn(`[${endpointName}] Rate limited, Retry-After: ${retryAfter}s`);
    sleep(retryAfter);
    return true;
  }
  return false;
}

/**
 * Validate API response structure based on endpoint type
 * @param {http.Response} response - HTTP response
 * @param {string} endpointType - Type: 'list', 'detail', 'sitemap'
 * @returns {object} - Validation checks object
 */
function validateApiResponse(response, endpointType = 'list') {
  const checks = {
    'status_ok': response.status === 200,
    'valid_json': false,
    'has_data': false,
  };

  // Handle rate limit
  if (response.status === 429) {
    return { ...checks, 'rate_limited': true };
  }

  // Handle server errors
  if (response.status >= 500) {
    return { ...checks, 'server_error': true };
  }

  // Parse JSON
  try {
    const body = JSON.parse(response.body);
    checks.valid_json = true;

    // Validate based on endpoint type
    if (endpointType === 'list') {
      // List endpoints: {data: [], meta: {}, links: {}}
      checks.has_data = Array.isArray(body.data);
      checks.has_meta = body.meta !== undefined;
    } else if (endpointType === 'detail') {
      // Detail endpoints: {data: {id, name, ...}}
      checks.has_data = body.data !== undefined && typeof body.data === 'object' && body.data !== null;
    } else if (endpointType === 'sitemap') {
      // Sitemap endpoints: {data: [{slug, updated_at}, ...]}
      checks.has_data = Array.isArray(body.data);
    }

    return checks;
  } catch (e) {
    return { ...checks, 'parse_error': e.message };
  }
}

/**
 * Make HTTP request with proper error handling and validation
 * @param {string} method - HTTP method
 * @param {string} url - Request URL
 * @param {object} params - Request parameters
 * @param {string} endpointName - Name for logging
 * @param {string} endpointType - Type: 'list', 'detail', 'sitemap'
 * @returns {object} - {response, checks, isRateLimited}
 */
function makeRequest(method, url, params, endpointName, endpointType = 'list') {
  const response = http.request(method, url, params);
  responseTime.add(response.timings.duration);

  const isRateLimited = handleRateLimit(response, endpointName);
  
  if (isRateLimited) {
    return { response, checks: { 'rate_limited': true }, isRateLimited: true };
  }

  const validation = validateApiResponse(response, endpointType);
  
  const checks = {
    [`${endpointName} status is 200`]: response.status === 200,
    [`${endpointName} valid JSON`]: validation.valid_json,
    [`${endpointName} has data`]: validation.has_data,
  };

  // Only count as error if not rate limited and status is not 200
  if (response.status !== 200 && response.status !== 429) {
    errorRate.add(1);
  }

  return { response, checks, isRateLimited: false };
}

// ============================================
// SCENARIO FUNCTIONS
// ============================================

// Scenario 1: Health Check & Site Info
function scenarioHealthCheck() {
  // Health check endpoint
  const healthRes = http.get(`${BASE_URL}/health`);
  const healthCheck = check(healthRes, {
    'health status is 200': (r) => r.status === 200,
    'health response time < 1s': (r) => r.timings.duration < 1000,
  });
  if (!healthCheck) errorRate.add(1);

  sleep(0.5);

  // Sites listing endpoint
  const { response: sitesRes, checks: sitesChecks, isRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites`,
    null,
    'sites',
    'list'
  );

  if (!isRateLimited) {
    const sitesCheck = check(sitesRes, sitesChecks);
    if (!sitesCheck && sitesRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);
}

// Scenario 2: Product Categories & Products Listing
function scenarioProductBrowsing() {
  // Get product categories
  const { response: categoriesRes, checks: categoriesChecks, isRateLimited: catRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/product-categories`,
    null,
    'product-categories',
    'list'
  );

  if (!catRateLimited) {
    const categoriesCheck = check(categoriesRes, categoriesChecks);
    if (!categoriesCheck && categoriesRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);

  // Get all products
  const { response: productsRes, checks: productsChecks, isRateLimited: prodRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/products?per_page=10`,
    null,
    'products',
    'list'
  );

  if (!prodRateLimited) {
    const productsCheck = check(productsRes, productsChecks);
    if (!productsCheck && productsRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);

  // Get featured products
  const { response: featuredRes, checks: featuredChecks, isRateLimited: featRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/products?is_featured=true&per_page=5`,
    null,
    'featured-products',
    'list'
  );

  if (!featRateLimited) {
    const featuredCheck = check(featuredRes, featuredChecks);
    if (!featuredCheck && featuredRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);
}

// Scenario 3: Product Detail & Similar Products
function scenarioProductDetail() {
  // First get products list to get a product identifier
  const { response: productsRes, isRateLimited: listRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/products?per_page=1`,
    null,
    'products-list-for-detail',
    'list'
  );
  
  if (!listRateLimited && productsRes.status === 200) {
    try {
      const body = JSON.parse(productsRes.body);
      if (Array.isArray(body.data) && body.data.length > 0) {
        const productSlug = body.data[0].slug || body.data[0].id;
        
        sleep(0.5);

        // Get product detail
        const { response: detailRes, checks: detailChecks, isRateLimited: detailRateLimited } = makeRequest(
          'GET',
          `${BASE_URL}/sites/${SITE_SLUG}/products/${productSlug}`,
          null,
          'product-detail',
          'detail'
        );

        if (!detailRateLimited) {
          const detailCheck = check(detailRes, detailChecks);
          if (!detailCheck && detailRes.status !== 429) {
            errorRate.add(1);
          }
        }

        sleep(1);

        // Get similar products
        const { response: similarRes, checks: similarChecks, isRateLimited: similarRateLimited } = makeRequest(
          'GET',
          `${BASE_URL}/sites/${SITE_SLUG}/products/${productSlug}/similar`,
          null,
          'similar-products',
          'list'
        );

        if (!similarRateLimited) {
          const similarCheck = check(similarRes, similarChecks);
          if (!similarCheck && similarRes.status !== 429) {
            errorRate.add(1);
          }
        }
      }
    } catch (e) {
      errorRate.add(1);
      console.error(`Error in scenarioProductDetail: ${e.message}`);
    }
  }

  sleep(1);
}

// Scenario 4: Blog Listing & Categories
function scenarioBlogBrowsing() {
  // Get blog categories
  const { response: blogCategoriesRes, checks: blogCategoriesChecks, isRateLimited: catRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blog-categories`,
    null,
    'blog-categories',
    'list'
  );

  if (!catRateLimited) {
    const blogCategoriesCheck = check(blogCategoriesRes, blogCategoriesChecks);
    if (!blogCategoriesCheck && blogCategoriesRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);

  // Get blogs list
  const { response: blogsRes, checks: blogsChecks, isRateLimited: blogsRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blogs?per_page=10`,
    null,
    'blogs',
    'list'
  );

  if (!blogsRateLimited) {
    const blogsCheck = check(blogsRes, blogsChecks);
    if (!blogsCheck && blogsRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);

  // Get featured blogs
  const { response: featuredBlogsRes, checks: featuredBlogsChecks, isRateLimited: featRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blogs?is_featured=true&per_page=5`,
    null,
    'featured-blogs',
    'list'
  );

  if (!featRateLimited) {
    const featuredBlogsCheck = check(featuredBlogsRes, featuredBlogsChecks);
    if (!featuredBlogsCheck && featuredBlogsRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);
}

// Scenario 5: Blog Detail
function scenarioBlogDetail() {
  // First get blogs list to get a blog identifier
  const { response: blogsRes, isRateLimited: listRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blogs?per_page=1`,
    null,
    'blogs-list-for-detail',
    'list'
  );
  
  if (!listRateLimited && blogsRes.status === 200) {
    try {
      const body = JSON.parse(blogsRes.body);
      if (Array.isArray(body.data) && body.data.length > 0) {
        const blogSlug = body.data[0].slug || body.data[0].id;
        
        sleep(0.5);

        // Get blog detail
        const { response: detailRes, checks: detailChecks, isRateLimited: detailRateLimited } = makeRequest(
          'GET',
          `${BASE_URL}/sites/${SITE_SLUG}/blogs/${blogSlug}`,
          null,
          'blog-detail',
          'detail'
        );

        if (!detailRateLimited) {
          const detailCheck = check(detailRes, detailChecks);
          if (!detailCheck && detailRes.status !== 429) {
            errorRate.add(1);
          }
        }
      }
    } catch (e) {
      errorRate.add(1);
      console.error(`Error in scenarioBlogDetail: ${e.message}`);
    }
  }

  sleep(1);
}

// Scenario 6: Search & Filter
function scenarioSearchAndFilter() {
  // Search products
  const { response: productSearchRes, checks: productSearchChecks, isRateLimited: searchRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/products?q=burger&per_page=5`,
    null,
    'product-search',
    'list'
  );

  if (!searchRateLimited) {
    const productSearchCheck = check(productSearchRes, productSearchChecks);
    if (!productSearchCheck && productSearchRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);

  // Search blogs
  const { response: blogSearchRes, checks: blogSearchChecks, isRateLimited: blogSearchRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blogs?q=tips&per_page=5`,
    null,
    'blog-search',
    'list'
  );

  if (!blogSearchRateLimited) {
    const blogSearchCheck = check(blogSearchRes, blogSearchChecks);
    if (!blogSearchCheck && blogSearchRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);

  // Filter products by category
  const { response: categoryFilterRes, checks: categoryFilterChecks, isRateLimited: filterRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/products?category=burger&per_page=5`,
    null,
    'category-filter',
    'list'
  );

  if (!filterRateLimited) {
    const categoryFilterCheck = check(categoryFilterRes, categoryFilterChecks);
    if (!categoryFilterCheck && categoryFilterRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);
}

// Scenario 7: Tags & Authors
function scenarioTagsAndAuthors() {
  // Get tags
  const { response: tagsRes, checks: tagsChecks, isRateLimited: tagsRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/tags`,
    null,
    'tags',
    'list'
  );

  if (!tagsRateLimited) {
    const tagsCheck = check(tagsRes, tagsChecks);
    if (!tagsCheck && tagsRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);

  // Get blog authors
  const { response: authorsRes, checks: authorsChecks, isRateLimited: authorsRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blogs-authors`,
    null,
    'blog-authors',
    'list'
  );

  if (!authorsRateLimited) {
    const authorsCheck = check(authorsRes, authorsChecks);
    if (!authorsCheck && authorsRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);
}

// Scenario 8: Sitemap Endpoints (High Volume)
function scenarioSitemap() {
  // Blogs sitemap
  const { response: blogsSitemapRes, checks: blogsSitemapChecks, isRateLimited: blogsSitemapRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blogs-sitemap`,
    null,
    'blogs-sitemap',
    'sitemap'
  );

  if (!blogsSitemapRateLimited) {
    const blogsSitemapCheck = check(blogsSitemapRes, blogsSitemapChecks);
    if (!blogsSitemapCheck && blogsSitemapRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);

  // Products sitemap
  const { response: productsSitemapRes, checks: productsSitemapChecks, isRateLimited: productsSitemapRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/products-sitemap`,
    null,
    'products-sitemap',
    'sitemap'
  );

  if (!productsSitemapRateLimited) {
    const productsSitemapCheck = check(productsSitemapRes, productsSitemapChecks);
    if (!productsSitemapCheck && productsSitemapRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);

  // Blog categories sitemap
  const { response: blogCategoriesSitemapRes, checks: blogCategoriesSitemapChecks, isRateLimited: blogCatSitemapRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/blog-categories-sitemap`,
    null,
    'blog-categories-sitemap',
    'sitemap'
  );

  if (!blogCatSitemapRateLimited) {
    const blogCategoriesSitemapCheck = check(blogCategoriesSitemapRes, blogCategoriesSitemapChecks);
    if (!blogCategoriesSitemapCheck && blogCategoriesSitemapRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(0.5);

  // Product categories sitemap
  const { response: productCategoriesSitemapRes, checks: productCategoriesSitemapChecks, isRateLimited: prodCatSitemapRateLimited } = makeRequest(
    'GET',
    `${BASE_URL}/sites/${SITE_SLUG}/product-categories-sitemap`,
    null,
    'product-categories-sitemap',
    'sitemap'
  );

  if (!prodCatSitemapRateLimited) {
    const productCategoriesSitemapCheck = check(productCategoriesSitemapRes, productCategoriesSitemapChecks);
    if (!productCategoriesSitemapCheck && productCategoriesSitemapRes.status !== 429) {
      errorRate.add(1);
    }
  }

  sleep(1);
}

// ============================================
// MAIN FUNCTION - Weighted Scenario Distribution
// ============================================

/**
 * Weighted scenario distribution for more realistic user behavior
 * Higher weight = more likely to be selected
 */
const scenarioWeights = [
  { scenario: scenarioHealthCheck, weight: 10, name: 'Health Check' },
  { scenario: scenarioProductBrowsing, weight: 30, name: 'Product Browsing' },
  { scenario: scenarioProductDetail, weight: 25, name: 'Product Detail' },
  { scenario: scenarioBlogBrowsing, weight: 20, name: 'Blog Browsing' },
  { scenario: scenarioBlogDetail, weight: 15, name: 'Blog Detail' },
  { scenario: scenarioSearchAndFilter, weight: 15, name: 'Search & Filter' },
  { scenario: scenarioTagsAndAuthors, weight: 5, name: 'Tags & Authors' },
  { scenario: scenarioSitemap, weight: 2, name: 'Sitemap' },
];

/**
 * Select scenarios based on weighted random distribution
 * @param {number} count - Number of scenarios to select
 * @returns {Array} - Array of selected scenario functions
 */
function selectWeightedScenarios(count) {
  const selected = [];
  const available = [...scenarioWeights];

  for (let i = 0; i < count && available.length > 0; i++) {
    const totalWeight = available.reduce((sum, s) => sum + s.weight, 0);
    let random = Math.random() * totalWeight;

    for (let j = 0; j < available.length; j++) {
      random -= available[j].weight;
      if (random <= 0) {
        selected.push(available[j].scenario);
        available.splice(j, 1); // Remove selected to avoid duplicates
        break;
      }
    }
  }

  return selected;
}

// Main function - Weighted scenario distribution for realistic user behavior
export default function () {
  // Select 1-3 scenarios per virtual user (more realistic than 2-4)
  const numScenarios = Math.floor(Math.random() * 3) + 1; // 1-3 scenarios
  const selectedScenarios = selectWeightedScenarios(numScenarios);

  for (const scenario of selectedScenarios) {
    try {
      scenario();
    } catch (error) {
      errorRate.add(1);
      console.error(`Scenario error: ${error.message || error}`);
    }
  }

  // Random sleep between 1-3 seconds to simulate real user think time
  sleep(Math.random() * 2 + 1);
}

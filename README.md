# SL Product Facts — 1-Way POS Product Sync API

Sri Lanka's open, duplicate-proof retail product & barcode database (`UNIQUE(barcode)`).  
Use this **Universal 1-Way Read-Only API** to sync verified Sri Lankan retail products (barcodes, product names, brands, categories, pack sizes, units, MRP, and product photos) directly into **any POS, ERP, e-commerce, or inventory billing system**.

> **Looking for a complete, ready-to-use POS system?**  
> Visit **[www.nexdv.gleeze.com](https://www.nexdv.gleeze.com)** to explore and download our full retail POS software solution with built-in catalog sync.

---

## Useful Links

- **GitHub Repository:** [github.com/infonexdv-oss/sl-product-facts](https://github.com/infonexdv-oss/sl-product-facts)
- **Live Website:** Click the **1-Way API** button on the hosted SL Product Facts site to view & copy the live API Base URL and Public Read-Only Key ([config.js](./config.js)).
- **Complete POS Software Download:** [https://www.nexdv.gleeze.com](https://www.nexdv.gleeze.com)
- **Database Schema & Read-Only SQL Helpers:** [supabase-schema.sql](./supabase-schema.sql) &bull; [supabase-oneway-api.sql](./supabase-oneway-api.sql)

---

## 1. API Credentials & Headers

All 1-Way sync requests are read-only `GET` requests over HTTPS.  
Open the **1-Way API** modal on the SL Product Facts website (or check [`config.js`](./config.js)) to copy your `API_BASE_URL` and `PUBLIC_API_KEY`.

**Base Endpoint:**
```text
https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products
```

**Required HTTP Headers on Every Request:**
```http
apikey: <PUBLIC_API_KEY_FROM_WEBSITE_OR_CONFIG_JS>
Authorization: Bearer <PUBLIC_API_KEY_FROM_WEBSITE_OR_CONFIG_JS>
```

---

## 2. How to Setup 1-Way Product Sync in Your POS System

### Step A — Single Barcode Auto-Fill (On Barcode Scan)
When a cashier or storekeeper scans a barcode during **Add Product** or **Quick Item Entry**, query by exact barcode (`barcode=eq.<CODE>`):

```http
GET https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products?barcode=eq.4791034042215&select=barcode,name,brand,category,size,unit,description,image_url,mrp,country,verified,updated_at
```

- Returns a JSON array (`[]` if not found, or `[ { ... } ]` with 1 matching product).
- Map `name`, `brand`, `category`, `size`, `unit`, `mrp`, and `image_url` straight into your POS product form.

---

### Step B — Full Product Catalog Bulk Import (Paginated)
To import all products into your local POS database cleanly without timeouts, fetch pages ordered by `updated_at.asc`:

```http
GET https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products?select=barcode,name,brand,category,size,unit,description,image_url,mrp,country,verified,updated_at&order=updated_at.asc&limit=200&offset=0
Prefer: count=exact
```

- Increment `offset` (`0`, `200`, `400`, ...) until fewer than `200` records are returned.
- Save the `updated_at` value of the last synced product in your POS settings table.

---

### Step C — Incremental / Scheduled Delta Sync (Keep POS Up to Date)
Run this query periodically (e.g. on POS startup or every 1 hour) passing the last saved `updated_at` timestamp (`gt.` = strictly greater than):

```http
GET https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products?select=barcode,name,brand,category,size,unit,description,image_url,mrp,country,verified,updated_at&updated_at=gt.2026-12-01T00:00:00Z&order=updated_at.asc&limit=500
```

- Upsert matching rows in your local POS table by **`barcode`** (skip or preserve your store's own custom selling price, stock quantity, and cost fields!).

---

### Step D — Filter by Category or Search by Name
```http
# Filter by category
GET .../rest/v1/sl_products?select=barcode,name,brand,category,size,unit,image_url,mrp&category=eq.Biscuits%20%26%20Bakery&limit=200

# Case-insensitive search by product name or brand
GET .../rest/v1/sl_products?select=barcode,name,brand,category,size,unit,image_url,mrp&or=(name.ilike.*cracker*,brand.ilike.*maliban*)&limit=50
```

---

## 3. Code Examples for Any POS Backend

### JavaScript / Node.js / Electron POS
```js
const BASE_URL = 'https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products';
const API_KEY = '<PUBLIC_API_KEY>'; // From SL Product Facts "1-Way API" modal or config.js
const FIELDS = 'barcode,name,brand,category,size,unit,description,image_url,mrp,country,verified,updated_at';

export async function lookupBarcode(barcode) {
  const res = await fetch(`${BASE_URL}?barcode=eq.${encodeURIComponent(barcode)}&select=${FIELDS}`, {
    headers: { apikey: API_KEY, Authorization: `Bearer ${API_KEY}` }
  });
  const rows = await res.json();
  return rows[0] || null;
}

export async function syncUpdatedProducts(lastUpdatedIso = '1970-01-01T00:00:00Z') {
  const qs = new URLSearchParams({
    select: FIELDS,
    updated_at: `gt.${lastUpdatedIso}`,
    order: 'updated_at.asc',
    limit: '500'
  });
  const res = await fetch(`${BASE_URL}?${qs}`, {
    headers: { apikey: API_KEY, Authorization: `Bearer ${API_KEY}` }
  });
  return res.json();
}
```

### Python POS / Desktop Sync Script
```python
import requests

BASE_URL = "https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products"
API_KEY = "<PUBLIC_API_KEY>"  # From SL Product Facts "1-Way API" modal or config.js
HEADERS = {"apikey": API_KEY, "Authorization": f"Bearer {API_KEY}"}
FIELDS = "barcode,name,brand,category,size,unit,description,image_url,mrp,country,verified,updated_at"

def sync_products(since_iso="1970-01-01T00:00:00Z", limit=500, offset=0):
    params = {
        "select": FIELDS,
        "updated_at": f"gt.{since_iso}",
        "order": "updated_at.asc",
        "limit": limit,
        "offset": offset,
    }
    resp = requests.get(BASE_URL, headers=HEADERS, params=params, timeout=15)
    resp.raise_for_status()
    return resp.json()
```

### cURL Quick Test
```bash
curl "https://lijrqsrlymljjtrnwpom.supabase.co/rest/v1/sl_products?barcode=eq.4791034042215&select=barcode,name,brand,category,size,unit,mrp,image_url" \
  -H "apikey: <PUBLIC_API_KEY>" \
  -H "Authorization: Bearer <PUBLIC_API_KEY>"
```

---

## 4. JSON Response Schema

Each record returned by the 1-Way API has the following fields:

| Field | Type | Description |
| :--- | :--- | :--- |
| `barcode` | `string` | Unique 8&ndash;14 digit retail barcode (EAN-8, UPC-A, EAN-13, GTIN-14) |
| `name` | `string` | Standard retail product title |
| `brand` | `string` | Brand / manufacturer name |
| `category` | `string` | Retail category (e.g. `Biscuits & Bakery`, `Beverages`) |
| `size` | `string` | Pack size / weight / volume (e.g. `490g`, `1L`) |
| `unit` | `string` | Default unit (`Pcs`, `Pack`, `Bottle`, `Kg`, etc.) |
| `description` | `string` | Optional product notes |
| `image_url` | `string` | Public CDN URL for compressed product image |
| `mrp` | `number \| null` | Maximum Retail Price (LKR), when available |
| `country` | `string` | Origin country (`Sri Lanka`) |
| `verified` | `boolean` | Community / admin verification flag |
| `updated_at` | `string` | ISO-8601 UTC timestamp for incremental delta sync |

---

## 5. Self-Hosting & Database Setup (Optional)

If you want to host your own private instance of SL Product Facts:

1. Create a free project at [supabase.com](https://supabase.com).
2. Run [`supabase-schema.sql`](./supabase-schema.sql) and [`supabase-oneway-api.sql`](./supabase-oneway-api.sql) in the Supabase **SQL Editor**.
3. Update [`config.js`](./config.js) with your Supabase Project URL and Publishable/Anon Key.
4. Deploy the `sl-product-facts/` files (`index.html`, `styles.css`, `app.js`, `config.js`, `README.md`) to **GitHub Pages** or **Cloudflare Pages**.

---

## Need a Full Retail POS System?

Want an all-in-one billing, batch & expiry inventory, customer credit, analytics, and automated product-database-connected POS software without building from scratch?  
Visit **[www.nexdv.gleeze.com](https://www.nexdv.gleeze.com)**.

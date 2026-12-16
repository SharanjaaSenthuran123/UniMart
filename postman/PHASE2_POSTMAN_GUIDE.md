# UniMart Phase 2 - Postman Testing Guide

Product catalogue, product search and security.
This guide assumes you have **never used Postman before**. Follow it from top to bottom.

---

## 0. What is new in Phase 2

| Route | What it does |
|---|---|
| `GET /api/products` | Lists active products. `?q=text` searches name and description (existing route, now also returns `image_url` and `count`). |
| `GET /api/products/:id` | **New.** One product. |
| `GET /api/product-images/:file` | **New.** The product pictures. |

Other changes: a database migration adds the `image_file` column, there are 8 sample products with pictures, and the website has a new catalogue page and a product details page (`/products/1`).

---

## 1. Put the new version in place (without losing your data)

Extract the ZIP **on top of** your current UniMart folder and choose **Replace** when Windows asks.
**Do not delete your old folder first.** These three things are NOT in the ZIP, and your project needs them:

- `backend/.env` (your settings)
- `backend/certs/` (your HTTPS certificate)
- `backend/data/` (your database)

Then install packages once (nothing new is required, but this makes sure everything is in place):

```bash
cd backend
npm install
cd ../frontend
npm install
```

---

## 2. Start the backend

Open a terminal in the `backend` folder.

**If you already have a database (most people):**

```bash
npm run db:migrate          # optional: the server also does this by itself on start
npm run db:seed:products    # adds 8 sample products + pictures; safe to run again
npm run dev
```

`db:migrate` saves a copy of your database in `backend/data/backups/` before it changes anything. Your users, products and orders are not touched.

**If you want a brand-new database** (this deletes the old one, so stop and think first):

```bash
npm run db:reset
npm run dev
```

You should see:

```
UniMart API running on https://localhost:3000
```

Keep this terminal open while you test. Quick check: open `https://localhost:3000/api/health` in a browser. Accept the certificate warning. You should see `{"status":"ok","database":"ok"}`.

---

## 3. Open Postman and turn off SSL checking

Your backend uses a self-signed certificate (development only), so Postman must be told to accept it.

1. Open the **Postman** app. (Not installed? Download it from postman.com. You can skip signing in by choosing "Continue without an account" or similar, if offered.)
2. Click the **gear icon** (top right) and choose **Settings**.
3. On the **General** tab, find **SSL certificate verification** and switch it **OFF**.
4. Close Settings. **Switch it back ON when you finish testing.**

---

## 4. Import the collection

1. Click **Import** (top left of Postman).
2. Drag in `postman/UniMart_Phase2_Collection.json`, or click **Files** and choose it.
3. Click **Import**.

You should now see **UniMart Phase 2 - Product Catalogue, Search and Security** in the left sidebar, with folders `0` to `H`.

## 5. Import the environment

1. Click **Import** again.
2. Choose `postman/UniMart_Environment.json` and import it.

It contains three plain settings and **no passwords** (these tests do not need a login):

| Variable | Value | Meaning |
|---|---|---|
| `baseUrl` | `https://localhost:3000` | Where your backend runs |
| `hiddenProductId` | `7` | The ID of the hidden (inactive) demo product |
| `missingProductId` | `999999` | An ID that does not exist |

## 6. Select the environment

At the **top right** of Postman there is a drop-down that says **No Environment**. Click it and choose **UniMart Local**. It must show UniMart Local, otherwise the requests have no address to call.

> **Check the hidden product ID (only if you did NOT use `db:reset`).** Request H2 needs the ID of an *inactive* product. In your terminal, in the `backend` folder, run:
> ```bash
> node -e "import('./src/database/db.js').then(({db})=>console.log(db.prepare('SELECT id, name FROM products WHERE is_active = 0').all()))"
> ```
> In a fresh database this prints `[ { id: 7, name: 'Hidden Test Item' } ]`. If your ID is different, open the environment (the eye icon next to the drop-down, then Edit) and change `hiddenProductId`.

---

## 7. Run one request (to learn how it works)

1. Open the folder **0 Check the backend is running** and click **0.1 Health check**.
2. Click the blue **Send** button.
3. Look at the lower half of the screen:
   - **Status** (right side, above the response) should say **200 OK**.
   - The **Body** tab shows `{"status":"ok","database":"ok"}`.
   - Click the **Test Results** tab. You should see green **PASS** lines.

If you see an error such as *Could not send request* or *ECONNREFUSED*, the backend is not running. Go back to step 2.

## 8. Run the whole collection

Running everything at once is the normal way. The requests must run **in order**, because some of them use values saved by earlier ones (for example A1 saves the number of products).

1. Hover over the collection name in the sidebar, click the three dots **...**, and choose **Run collection** (older versions: **Run**).
2. Leave all settings as they are (1 iteration, no delay).
3. Click **Run UniMart Phase 2...**.
4. When it finishes you see a summary. **Every test should be green. Nothing should be red.**

> **Before you run it a second time, wait 60 seconds** (or restart the backend). Folder G deliberately triggers the search rate limit (see section 11). Until the minute has passed, searches return `429`, so the earlier folders would show red.

---

## 9. Every request: what to run and what should appear

Searches look at the product name **and** description, ignore upper/lower case and trim spaces around the text. An empty search is **not** an error: it shows the whole catalogue (so `?q=` returns 200 with every product).


**Folder 0 Check the backend is running**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| 0.1 | Health check<br>`GET /api/health` | **200** | Expected: 200 and {"status":"ok","database":"ok"}. |

**Folder A Normal product listing**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| A1 | List all products<br>`GET /api/products` | **200** | GET /api/products with no search. Expected: 200 and a "products" array with every ACTIVE product (at least 6). |
| A2 | Product details<br>`GET /api/products/{{productId}}` | **200** | GET /api/products/{{productId}}. Expected: 200 and one "product" object (the id was saved by request A1). |
| A3 | Product picture is served safely<br>`GET /api/product-images/notebook-a5.svg` | **200** | GET /api/product-images/notebook-a5.svg. Expected: 200, an SVG image, with a strict Content-Security-Policy so the file cannot run scripts. |

**Folder B Normal product search**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| B1 | Search for an existing product<br>`GET /api/products?q=calculator` | **200** | GET /api/products?q=calculator. Expected: 200 and exactly "Scientific Calculator". |
| B2 | Search ignores upper or lower case and matches part of a name<br>`GET /api/products?q=NOTE` | **200** | GET /api/products?q=NOTE. Expected: 200 and a list that includes "Notebook A5". |
| B3 | Spaces around the search are trimmed<br>`GET /api/products?q=%20%20pen%20%20` | **200** | GET /api/products?q=%20%20pen%20%20 (two spaces, "pen", two spaces). Expected: 200 and "Gel Pen Set" is found. |
| B4 | Search with no match<br>`GET /api/products?q=zzzznomatch` | **200** | GET /api/products?q=zzzznomatch. Expected: 200 and an empty list (not an error). |
| B5 | Percent sign is searched as plain text<br>`GET /api/products?q=%25` | **200** | GET /api/products?q=%25 (a single % sign). In SQL LIKE, % means "anything", but here it must be treated as a normal character. Expected: 200 and an empty list. |

**Folder C Empty search**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| C1 | Empty search<br>`GET /api/products?q=` | **200** | GET /api/products?q= . Expected: 200 and the full catalogue (same number of products as request A1). |
| C2 | Spaces-only search<br>`GET /api/products?q=%20%20%20` | **200** | GET /api/products?q=%20%20%20 . Expected: 200 and the full catalogue. |

**Folder D SQL injection tests**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| D1 | SQL injection: ' OR 1=1 --<br>`GET /api/products?q=' OR 1=1 --` | **200** | q = ' OR 1=1 -- . If vulnerable, ALL products would be returned. Expected: 200 and an empty list. |
| D2 | SQL injection: UNION SELECT from users<br>`GET /api/products?q=' UNION SELECT id,email,password_hash,role,created_at,0 FROM users --` | **200** | q = ' UNION SELECT id,email,password_hash,role,created_at,0 FROM users -- . If vulnerable, emails or password hashes would appear. Expected: 200, empty list, no user data. |
| D3 | SQL injection: DROP TABLE<br>`GET /api/products?q='; DROP TABLE products; --` | **200** | q = '; DROP TABLE products; -- . Expected: 200 and an empty list. The next request checks the table still exists. |
| D4 | Products table is still intact<br>`GET /api/products` | **200** | GET /api/products. Expected: 200 and the same number of products as at the start. |
| D5 | SQL injection in the product id: 1 OR 1=1<br>`GET /api/products/1 OR 1=1` | **400** | GET /api/products/1 OR 1=1 . The id must be digits only. Expected: 400 {"error":"Invalid product id"} and no product data. |
| D6 | SQL injection in the product id: 1; DROP TABLE<br>`GET /api/products/1; DROP TABLE products` | **400** | GET /api/products/1; DROP TABLE products . Expected: 400 {"error":"Invalid product id"}. |

**Folder E XSS input tests**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| E1 | XSS in search: <script>alert(1)</script><br>`GET /api/products?q=<script>alert(1)</script>` | **200** | q = <script>alert(1)</script> . Expected: 200, JSON only, nothing echoed back, no products. |
| E2 | XSS in search: image onerror<br>`GET /api/products?q="><img src=x onerror=alert(1)>` | **200** | q = "><img src=x onerror=alert(1)> . Expected: the same safe result as E1. |
| E3 | XSS in the product id<br>`GET /api/products/<script>` | **400** | GET /api/products/<script> . Expected: 400 JSON error that does not echo the text. |

**Folder F Long and invalid input tests**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| F1 | Search with 101 characters<br>`GET /api/products?q={{q101}}` | **400** | 101 letters "a". One more than the limit. Expected: 400 {"error":"Search must be plain text of at most 100 characters"}. |
| F2 | Search with exactly 100 characters<br>`GET /api/products?q={{q100}}` | **200** | 100 letters "a" is the longest allowed search. Expected: 200 (no products match). |
| F3 | Excessively long search (5000 characters)<br>`GET /api/products?q={{q5000}}` | **400** | 5000 letters "a". Expected: 400, rejected before it reaches the database. |
| F4 | Search sent twice (?q=a&q=b)<br>`GET /api/products?q=a&q=b` | **400** | The same parameter twice becomes a list, not text. Expected: 400. |
| F5 | Search with a null byte (%00)<br>`GET /api/products?q=a%00b` | **400** | Control characters are not plain text. Expected: 400. |

**Folder G Search rate limiting**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| G1 | Search flood returns 429<br>`GET /api/products?q=flood` | **429** | Before this request is sent, a script sends 35 quick searches, so this request is over the limit. Expected: 429 {"error":"Too many requests. Try again later."} with rate limit headers. |
| G2 | Product details use a separate limit<br>`GET /api/products/{{productId}}` | **200** | GET /api/products/{{productId}} straight after the flood. Expected: 200, because product details have their own, larger limit (120 per minute). |

**Folder H Invalid product ID tests**

| # | Request | Expected status | What you should see |
|---|---|---|---|
| H1 | Product that does not exist<br>`GET /api/products/{{missingProductId}}` | **404** | GET /api/products/{{missingProductId}} (999999). Expected: 404 {"error":"Product not found"}. |
| H2 | Inactive (hidden) product looks the same as a missing one<br>`GET /api/products/{{hiddenProductId}}` | **404** | GET /api/products/{{hiddenProductId}} (the hidden demo product, id 7 in a fresh database). Expected: 404 with the SAME body as H1, so nobody can discover hidden products. |
| H3 | Id is text (abc)<br>`GET /api/products/abc` | **400** | GET /api/products/abc. Expected: 400 {"error":"Invalid product id"}. |
| H4 | Id is zero<br>`GET /api/products/0` | **400** | GET /api/products/0. Expected: 400. |
| H5 | Id is negative<br>`GET /api/products/-1` | **400** | GET /api/products/-1. Expected: 400. |
| H6 | Id is a decimal<br>`GET /api/products/1.5` | **400** | GET /api/products/1.5. Expected: 400. |
| H7 | Id is far too large<br>`GET /api/products/99999999999999999999` | **400** | GET /api/products/99999999999999999999. Expected: 400 (not a server error). |


### Example responses

**A1 / C1 - list of products (200).** Products are sorted by name; prices are whole cents (`45000` = Rs. 450.00):

```json
{
  "count": 14,
  "products": [
    {
      "id": 6,
      "name": "Backpack",
      "description": "Water resistant, fits a 15 inch laptop",
      "price_cents": 675000,
      "stock": 20,
      "image_url": "/api/product-images/backpack.svg"
    }
  ]
}
```

**A2 - one product (200):**

```json
{ "product": { "id": 1, "name": "Notebook A5", "description": "200 ruled pages",
               "price_cents": 45000, "stock": 100, "image_url": "/api/product-images/notebook-a5.svg" } }
```

**B4, D1-D3, E1-E2 - nothing found, handled safely (200):**

```json
{ "count": 0, "products": [] }
```

**F1, F3, F4, F5 - bad search (400):**

```json
{ "error": "Search must be plain text of at most 100 characters" }
```

**D5, D6, E3, H3-H7 - bad product id (400):**

```json
{ "error": "Invalid product id" }
```

**H1, H2 - product not found or hidden (404, identical body on purpose):**

```json
{ "error": "Product not found" }
```

**G1 - too many searches (429), with `Retry-After` and `RateLimit` headers:**

```json
{ "error": "Too many requests. Try again later." }
```

---

## 10. How to tell that a test failed

- **In Postman (single request):** open the **Test Results** tab. A passing test shows a green **PASS**; a failing one shows a red **FAIL** with a reason, for example `expected response to have status code 200 but got 429`.
- **In the Collection Runner:** red crosses and a **Failed** count in the summary.
- **Always look at the Status code** at the top of the response too.

Common causes:

| What you see | Cause | Fix |
|---|---|---|
| *Could not send request* / `ECONNREFUSED` | Backend not running | Section 2 |
| *Unable to verify the first certificate* / SSL error | SSL verification is on | Section 3 |
| *Invalid URL* or `{{baseUrl}}` shown in the request | No environment selected | Section 6 |
| Many red tests with status **429** | Search limit still active | Wait 60 seconds or restart the backend |
| G1 shows **200** instead of 429 | SSL verification still on, so the flood requests never reached the server | Section 3, then wait 60 s and re-run |
| A2 fails with 404 | A1 did not run first, or "Notebook A5" is missing | Run A1 first; check `db:seed:products` ran |
| H2 fails with **200** | `hiddenProductId` is an active product | Section 6 (the `node -e` check) |
| B1 fails (more than one result) | Another product mentions "calculator" | Not a security issue; see the response body |

A **real security failure** would look like this: D1/D2/D3 returning products or user data, E1/E2 returning HTML or echoing the text, F-folder requests returning `200` or `500` instead of `400`, or G1 never returning `429`. If you ever see one, do not ignore it. Take a screenshot and tell me.

---

## 11. About the rate limit (folder G)

Search is limited to **30 requests per minute per address**. Request **G1** has a small script that first sends 35 quick searches, and then sends the real request, which is refused with `429`. This is the test passing: the server defended itself.

- Product details (`/api/products/:id`) have their **own** limit (120 per minute), which request G2 checks.
- To reset: **wait 60 seconds** or stop and restart the backend (the counters live in memory).

---

## 12. Check XSS in the browser (manual test)

Postman cannot show a web page, so this one is done by hand.

1. Keep the backend running. In a second terminal: `cd frontend`, then `npm run dev`.
2. Open `https://localhost:5173` (accept the certificate warning).
3. In the search box, type exactly: `<script>alert(1)</script>` and press **Search**.
4. **Expected (safe):**
   - **No pop-up box appears.**
   - The page says `0 results for “<script>alert(1)</script>”`. The text is shown as plain text, with the angle brackets visible.
   - Below it: "No products found."
5. **Failure would be:** a pop-up saying `1`, or the text missing from the page.
6. Optional: right-click the page, choose **Inspect**, and look at the Console. There should be no red errors from this.

Also try the invalid link `https://localhost:5173/products/abc`: it should say "This product link is not valid." and `https://localhost:5173/products/999999` should say "This product could not be found."

---

## 13. Saving screenshots as evidence

Create a clear name for each file and keep them in the project folder `screenshots/security-tests/` (it already exists).

**How to take a screenshot**
- Windows: press **Windows + Shift + S**, drag over the area, then paste into Paint (or open the notification) and save as PNG.
- Mac: press **Command + Shift + 4**, drag over the area; the file appears on your Desktop.

**What to capture for each important test (the request AND its result)**
1. The request name and the URL at the top.
2. The **Status** (for example `200 OK` or `429 Too Many Requests`).
3. The **Body**.
4. The **Test Results** tab showing the green PASS lines.

**Suggested file names**

| File | What it shows |
|---|---|
| `D1-sql-injection-pass.png` | D1 with 200, empty list, all PASS |
| `D2-union-pass.png` | D2 with no user data |
| `E1-xss-api-pass.png` | E1 response and PASS |
| `E-xss-browser-pass.png` | The website showing the script text as plain text with no pop-up |
| `F1-long-input-pass.png` | F1 with 400 and the message |
| `G1-rate-limit-429-pass.png` | G1 with 429 and headers |
| `H1-invalid-id-pass.png` | H1 with 404 |
| `runner-summary-pass.png` | The Collection Runner summary, all green |

**A failed-test screenshot you can make safely.** You cannot (and should not) make the app insecure on purpose. But you can show what a *failed run* looks like, which proves you can read one:

1. Run the whole collection once (all green). Do **not** wait.
2. Run it a second time straight away.
3. Many tests now fail with `got 429`, because the search limit is still active. Take a screenshot of the Runner summary and a failed test's message and save it as `runner-summary-fail-rate-limit.png`.
4. Wait 60 seconds and run again to get all green.

---

## 14. Look at the security log

Every refused or suspicious request is recorded. In the `backend` terminal (open a new one, the server can keep running):

```bash
npm run events
```

You should see rows such as:

| event_type | detail |
|---|---|
| `suspicious_input` | `search sql_pattern` or `search script_pattern` |
| `search_rejected` | `reason=too_long length=101` |
| `product_invalid_id` | `length=3` |
| `product_not_found` | `id=999999` |
| `rate_limited` | `GET /api/products/` |

The log stores **the kind of problem and the length, never the text that was typed**, and never passwords or session IDs.

---

## 15. Optional: run it from the command line

This is how the collection was tested while it was built. It needs no Postman account:

```bash
cd UniMart
npx newman run postman/UniMart_Phase2_Collection.json -e postman/UniMart_Environment.json --insecure
```

---

## 16. What was actually run when this phase was built

The collection was run with **Newman** (Postman's command-line runner) against a real running copy of the backend on HTTPS. I could not open the Postman desktop app in my environment.

- Fresh database (`db:init` + `db:seed`): **125 of 125 assertions passed**.
- To check that the tests can really fail, I temporarily made the search vulnerable to SQL injection in a throw-away copy; the collection then reported **7 failures** (including the injection returning every product). The vulnerable code is not in your project.
- Your older collections still pass: `unimart-auth` 35 of 35 and `unimart-search` 30 of 30 (two assertions were changed from "exactly 6 products" to "at least 6", because Phase 2 adds sample products).
- Running the new collection twice in a row fails the second time with `429`, and passes again after 65 seconds without restarting the backend.
- The migration was run against a database made by your original code (with users, products and orders): all data was identical afterwards and a backup was made.
- The React pages were rendered in a simulated browser (jsdom) with hostile product data and the exact `<script>alert(1)</script>` search; no script was created and no alert was called.
- **Not checked:** how the pages *look* in a real browser (layout, colours, phone screen). Please look at them yourself.

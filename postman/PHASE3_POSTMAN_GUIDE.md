# Phase 3 Postman guide

Start the backend first (`cd backend && npm install && npm run dev`). It applies migration 002 itself and saves a database backup first.

## 1. Import
Postman > **Import** > choose `UniMart_Phase3_Collection.json` and `UniMart_Environment.json`.

## 2. Configure
Select the **UniMart Local** environment. `baseUrl` is `https://localhost:3000`. Turn off Settings > General > **SSL certificate verification** (self-signed certificate) and turn it on again afterwards. Leave the other variables blank: the collection creates two fresh customers and a random password itself. Exporting the environment after a run includes that password, so don't commit the export.

## 3. Sessions and switching accounts
Run **00 Setup** first. Login sets the `unimart.sid` cookie (HttpOnly, Secure), and Postman's cookie jar sends it automatically. The jar holds **one** session for `localhost`. Before switching accounts, send **Log out**, or open **Cookies** (under Send) and delete `unimart.sid`. To confirm who you are, send `GET {{baseUrl}}/api/auth/me`. Sessions expire after 15 idle minutes and on server restart.

Run the whole collection in order (Collection > **Run**), since later requests use earlier values. Registration allows 10 attempts per 15 minutes, so about 5 full runs.

## 4. Cart (folders A, B, C)
| Request | Body | Success |
|---|---|---|
| `GET /api/cart` | | 200 `{items, total_cents}` |
| `POST /api/cart/items` (adds to existing quantity) | `{"productId":1,"quantity":2}` | 201 |
| `PUT /api/cart/items/:productId` | `{"quantity":3}` | 200 |
| `DELETE /api/cart/items/:productId` | | 200 |

## 5. Checkout (folder D)
`POST /api/orders/checkout` with header `Idempotency-Key` (16 to 64 letters, digits or hyphens; a new one for each new order). The order is built from the saved cart, and the body is ignored. Returns 201 `{replayed:false, order}`. Payment is simulated.
History: `GET /api/orders` and `GET /api/orders/:id`.

## 6. Price tampering (folder E)
Open **Checkout with forged price and total**, edit any number in the body and send. To repeat by hand, add to the cart first and use a new key. Expect 201 with `total_cents` equal to database price × cart quantity. Prices are in cents.

## 7. Ownership (folders H and J)
Customer A creates an order in D. H logs out, logs in as B and requests A's order ID: expect 404 `{"error":"Order not found"}`, the same as a missing order. J shows B's history is empty (a `customerId` query is ignored) and A sees their own.

## 8. Duplicate orders (folder I)
The same key is sent twice: 201, then 200 with `replayed:true` and the same order ID. Stock falls once and history grows by one. Note that a **different** key with a refilled cart is a new order.

## 9. Expected status codes
| Code | Meaning |
|---|---|
| 200 / 201 | Success / created |
| 400 | Bad quantity (only whole numbers 1 to 20), bad ID, missing key, empty cart |
| 401 | `Please log in` |
| 403 | Signed in but not a customer (for example admin), or a foreign `Origin` |
| 404 | Unknown product, item not in cart, or order not yours |
| 409 | Not enough stock; the whole order is rolled back |

## 10. Screenshot evidence
Save to `screenshots/security-tests/`. For each test capture the request (URL, headers, body), status, response and **Test Results** tab:
- `E-price-tampering.png`: forged body and the real total, plus the product's price.
- `H-ownership.png`: `/api/auth/me` as B, then the 404.
- `I-duplicate.png`: both responses with the same key, and stock before and after.
- `G-unauthenticated.png` and `F-invalid-quantity.png`.
- The Collection Runner summary.

Hide the password and session cookie value. `cd backend && npm run events` shows `order_created`, `order_replayed` and `order_not_found`.

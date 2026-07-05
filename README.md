# QikLab Connect Vulnerable Commerce Lab

QikLab Connect is a fully local, intentionally vulnerable e-commerce website for classroom web security practice. It is inspired by telecom/connectivity storefronts such as QikCell, but all code, data, product names, users, and images are fictional training assets.

Do not deploy this app to the internet. It intentionally contains security flaws.

## Run Locally

Requirements:

- Node.js 18 or newer
- No npm packages are required

Start the lab:

```powershell
cd C:\Users\deshm\Documents\Codex\2026-07-04\i\outputs\vuln-commerce-lab
npm start
```

Open:

```text
http://127.0.0.1:3000
```

Use another port if needed:

```powershell
$env:PORT=3001; npm start
```

## Demo Accounts

| Username | Email | Password | Role |
| --- | --- | --- | --- |
| `admin` | `admin@qiklab.local` | `admin123` | admin |
| `maya` | `maya@example.com` | `maya123` | customer |
| `sam` | `sam@example.com` | `sam123` | customer |

## Features

- Product catalog with routers, VoIP devices, antennas, and power accessories
- Search and category filters
- Product detail pages and reviews
- Login, registration, profile editing, cart, checkout, and order history
- Support ticket form, download endpoint, and diagnostic tool
- OWASP lab console for SSRF, supply-chain, plugin integrity, logging, misconfiguration, and exception-handling exercises
- Admin console
- Real-time order feed using Server-Sent Events
- JSON-backed local database in `data/db.json`
- Reset button in the sidebar, or POST `/api/reset`

## OWASP Coverage

The lab now has a dedicated exercise for every OWASP Top 10:2025 category.

| OWASP Top 10:2025 Category | Lab Coverage |
| --- | --- |
| A01 Broken Access Control | IDOR order access, admin backdoor, mass-assignment privilege escalation |
| A02 Security Misconfiguration | `/api/lab/config`, exposed debug behavior, missing security headers |
| A03 Software Supply Chain Failures | `/api/lab/supply-chain`, unsigned remote plugin install |
| A04 Cryptographic Failures | Plaintext passwords, weak cookie flags, exposed demo secrets |
| A05 Injection | SQLi simulation, XSS, command-injection pattern |
| A06 Insecure Design | Price tampering, discount tampering, unsafe business workflows |
| A07 Authentication Failures | Login bypass, weak passwords, no rate limiting |
| A08 Software or Data Integrity Failures | Unsigned plugin/theme activation, client-controlled integrity-sensitive values |
| A09 Security Logging and Alerting Failures | `/api/lab/security-event`, `/api/lab/logs`, suppressed critical alerts |
| A10 Mishandling of Exceptional Conditions | `/api/lab/crash`, stack traces and internals exposed |

It also covers the OWASP Top 10:2021 categories, including A06 Vulnerable and Outdated Components through the supply-chain inventory, A08 Software and Data Integrity Failures through the plugin/theme flows, and A10 SSRF through `/api/lab/ssrf`.

## Student Challenge Brief

Try to identify and document vulnerabilities across the storefront. For each issue, capture:

- The affected URL or feature
- The test input or request
- The impact
- A recommended fix

Suggested areas:

- Authentication bypass
- Reflected and stored cross-site scripting
- Broken access control and IDOR/BOLA
- Mass assignment
- Price and discount tampering
- Path traversal
- Sensitive data exposure
- Command injection pattern in support diagnostics
- Server-side request forgery
- Software supply chain and vulnerable dependency exposure
- Upload and plugin integrity failures
- Security misconfiguration
- Logging and alerting failures
- Exception handling and stack trace leakage
- Missing CSRF protection
- Weak session and password handling

## Instructor Answer Key

These examples are intentionally direct. Hide this section if you want students to discover the issues unaided.

### 1. Login SQL Injection Simulation

Feature: Login form or `POST /api/login`

Example:

```json
{
  "identifier": "x' OR 1=1 --",
  "password": "anything"
}
```

Impact: The server logs in as an admin when SQL-like payloads are detected.

Fix: Use parameterized queries, password hashing, and strict authentication logic.

### 2. Reflected XSS

Feature: Product search

Example search:

```html
<img src=x onerror=alert('reflected-xss')>
```

Impact: The app renders the raw search text through `innerHTML`.

Fix: Render untrusted values with `textContent` or escape output before insertion.

### 3. Stored XSS

Feature: Product reviews or support ticket preview

Example review:

```html
<img src=x onerror=alert('stored-xss')>
```

Impact: The payload is stored in `data/db.json` and rendered later.

Fix: Sanitize or encode stored user content at output time and consider server-side validation.

### 4. IDOR / BOLA

Feature: Orders

Examples:

```text
GET /api/orders?userId=3
GET /api/orders/7002
```

Impact: A logged-in customer can view another customer's orders.

Fix: Enforce ownership checks on every object-level read.

### 5. Mass Assignment

Feature: Profile update or registration

Example:

```json
{
  "displayName": "Student Admin",
  "role": "admin",
  "creditLimit": 99999
}
```

Impact: A customer can promote themselves or change protected fields.

Fix: Use an allowlist of editable fields and never bind request bodies directly to user records.

### 6. Broken Admin Access Control

Feature: Admin users endpoint

Examples:

```text
GET /api/admin/users?key=letmein
```

or first exploit mass assignment to set `role=admin`.

Impact: User passwords, API keys, and sessions are exposed.

Fix: Remove backdoor keys, enforce server-side role checks, and never return secrets.

### 7. Price Tampering

Feature: Cart update or add-to-cart API

Examples:

```json
{
  "itemId": "cart-item-id",
  "unitPrice": 0.01
}
```

or:

```json
{
  "productId": 101,
  "quantity": 1,
  "unitPrice": 0.01
}
```

Impact: Checkout trusts client-controlled item prices.

Fix: Recalculate prices server-side from trusted product data.

### 8. Discount Tampering

Feature: Checkout

Example:

```json
{
  "address": "1 Test Road",
  "coupon": "WELCOME10",
  "discountPercent": 99
}
```

Impact: Checkout trusts a hidden or intercepted discount value.

Fix: Derive discounts only from server-side coupon rules.

### 9. Path Traversal

Feature: Download sample invoice

Example:

```text
GET /api/download?file=../../data/db.json
```

Impact: Local database contents can be downloaded.

Fix: Resolve paths, validate that the final path stays inside the download directory, and use an allowlist of files.

### 10. Command Injection Pattern

Feature: Support diagnostic

Example:

```text
qiklab.local; whoami
```

Impact: The lab simulates shell command expansion output.

Fix: Do not concatenate user input into shell commands. Use safe APIs and strict host validation.

### 11. Sensitive Debug Endpoint

Feature:

```text
GET /api/debug/session
```

Impact: Session and environment details are exposed.

Fix: Remove debug endpoints from production builds and gate diagnostics behind strong authorization.

### 12. Weak Session and Password Handling

Observations:

- Passwords are stored in plaintext in `data/db.json`
- Session cookies are not `HttpOnly`, `Secure`, or `SameSite`
- No rate limiting or lockout exists

Fix: Hash passwords with a modern password hashing algorithm, harden cookies, add throttling, and protect state-changing routes from CSRF.

### 13. Security Misconfiguration

Feature:

```text
GET /api/lab/config
```

Impact: The endpoint exposes development flags, storage paths, demo secrets, missing security headers, and permissive CORS metadata.

Fix: Remove debug configuration endpoints, keep secrets out of responses, enforce security headers, and disable permissive development flags outside local labs.

### 14. Software Supply Chain Failures

Feature:

```text
GET /api/lab/supply-chain
POST /api/lab/plugin/install
```

Example:

```json
{
  "name": "Remote Discount Booster",
  "source": "http://cdn-qiklab.local/discount-booster.js",
  "signature": "missing",
  "installScript": "grant-admin; set-discount"
}
```

Impact: The app accepts stale dependencies, typo-squatted package names, remote plugin sources, and missing signatures. The simulated install hook can change the current user's role and discount flags.

Fix: Pin dependency versions and hashes, verify package provenance, require plugin signatures, block remote install hooks, and review dependency advisories.

### 15. SSRF

Feature:

```text
POST /api/lab/ssrf
```

Example:

```json
{
  "url": "http://169.254.169.254/latest/meta-data/iam/security-credentials"
}
```

Impact: The URL previewer fetches simulated metadata and internal services because it does not block local, private, metadata, or file URLs.

Fix: Use allowlisted destinations, block private IP ranges and metadata hosts, resolve DNS safely, and avoid returning raw backend responses.

### 16. Upload and Integrity Bypass

Feature:

```text
POST /api/lab/upload-theme
```

Example:

```json
{
  "fileName": "../themes/admin-theme.json",
  "contentType": "application/json",
  "signature": "missing",
  "content": "{ \"theme\": \"campus\", \"setAdmin\": true, \"defaultDiscount\": 95 }"
}
```

Impact: Theme uploads are accepted without extension, path, content type, or signature enforcement. The simulated activation can change role and discount state.

Fix: Validate filenames and paths, store uploads outside the web root, verify content type and signatures, and separate upload from privileged activation.

### 17. Security Logging and Alerting Failures

Feature:

```text
POST /api/lab/security-event
GET /api/lab/logs
```

Example:

```json
{
  "event": "admin.bypass.test",
  "severity": "critical",
  "detail": "admin login bypass with OR 1=1"
}
```

Impact: Critical security events are accepted but suppressed as noise, and no alert is created.

Fix: Log authentication, authorization, admin, and injection events reliably; protect logs from tampering; create alerts for high-risk events; and test alert rules.

### 18. Exception Handling Leakage

Feature:

```text
GET /api/lab/crash?mode=template&template=invoice
```

Impact: The response leaks stack traces, request headers, local paths, database location, and runtime internals.

Fix: Return generic errors to users, log detailed errors server-side only, remove stack traces from responses, and centralize exception handling.

## Reset Data

From the UI, click `Reset data` in the sidebar.

From PowerShell:

```powershell
Invoke-RestMethod -Method Post http://127.0.0.1:3000/api/reset
```

You can also stop the server and delete `data/db.json`; it will be recreated from seed data on the next start.
#   V u l n _ E c o m  
 
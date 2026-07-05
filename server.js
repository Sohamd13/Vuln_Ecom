const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

/* ================================================================
   SEED DATABASE — realistic store data
   ================================================================ */
const seedDatabase = {
  users: [
    {
      id: 1,
      username: "admin",
      email: "admin@qiklab.local",
      password: "admin123",
      role: "admin",
      displayName: "QikLab Admin",
      company: "QikLab Connect",
      creditLimit: 99999,
      apiKey: "admin-live-key-do-not-use",
    },
    {
      id: 2,
      username: "maya",
      email: "maya@example.com",
      password: "maya123",
      role: "customer",
      displayName: "Maya Sharma",
      company: "North Campus IT",
      creditLimit: 900,
      apiKey: "cust-maya-8362",
    },
    {
      id: 3,
      username: "sam",
      email: "sam@example.com",
      password: "sam123",
      role: "customer",
      displayName: "Sam Wilson",
      company: "Riverside Retail",
      creditLimit: 450,
      apiKey: "cust-sam-4911",
    },
    {
      id: 4,
      username: "priya",
      email: "priya@example.com",
      password: "priya2026",
      role: "customer",
      displayName: "Priya Nair",
      company: "CloudEdge Solutions",
      creditLimit: 1200,
      apiKey: "cust-priya-5021",
    },
  ],
  products: [
    {
      id: 101,
      slug: "orbit-5g-router",
      name: "Orbit 5G Indoor Router",
      category: "Routers",
      price: 219.99,
      originalPrice: 279.99,
      stock: 17,
      image: "/assets/orbit-router.png",
      tags: ["5g", "wifi 6", "sim router"],
      description:
        "Dual-band Wi-Fi 6 router with 5G failover, external antenna ports, and a guided setup wizard. Perfect for home offices and remote workspaces.",
      specs: ["5G/LTE fallback", "Wi-Fi 6", "4 x Gigabit LAN", "Nano-SIM slot"],
      rating: 4.7,
      reviewCount: 24,
      featured: true,
    },
    {
      id: 102,
      slug: "metro-lte-gateway",
      name: "Metro LTE Gateway",
      category: "Routers",
      price: 139.50,
      originalPrice: null,
      stock: 26,
      image: "/assets/metro-gateway.png",
      tags: ["lte", "gateway", "small business"],
      description:
        "Compact LTE gateway for kiosks, pop-up stores, and small offices that need quick connectivity without a wired broadband line.",
      specs: ["CAT 12 LTE", "Dual SIM", "VPN passthrough", "Wall mount"],
      rating: 4.3,
      reviewCount: 18,
      featured: false,
    },
    {
      id: 103,
      slug: "nexus-mesh-system",
      name: "Nexus Mesh Wi-Fi System",
      category: "Routers",
      price: 329.99,
      originalPrice: 399.99,
      stock: 8,
      image: "/assets/nexus-mesh.png",
      tags: ["mesh", "wifi 6e", "whole home"],
      description:
        "Tri-band Wi-Fi 6E mesh system with 3-pack nodes covering up to 6,000 sq ft. Seamless roaming, parental controls, and IoT network isolation.",
      specs: ["Wi-Fi 6E tri-band", "3 nodes included", "6,000 sq ft coverage", "2.5G WAN port"],
      rating: 4.8,
      reviewCount: 42,
      featured: true,
    },
    {
      id: 201,
      slug: "voxlite-ip-phone",
      name: "VoxLite IP Desk Phone",
      category: "VoIP",
      price: 89.99,
      originalPrice: null,
      stock: 43,
      image: "/assets/voxlite-phone.png",
      tags: ["voip", "sip", "office"],
      description:
        "SIP desk phone with HD voice, quick transfer keys, and Power-over-Ethernet support for clean, single-cable installations.",
      specs: ["2 SIP accounts", "PoE", "HD speaker", "Headset jack"],
      rating: 4.1,
      reviewCount: 15,
      featured: false,
    },
    {
      id: 202,
      slug: "callpod-conference-kit",
      name: "CallPod Conference Kit",
      category: "VoIP",
      price: 169.99,
      originalPrice: 199.99,
      stock: 12,
      image: "/assets/callpod-kit.png",
      tags: ["conference", "speaker", "voip"],
      description:
        "USB/SIP conference speaker kit tuned for meeting rooms, classrooms, and hybrid workshops with 360-degree microphone pickup.",
      specs: ["360-degree pickup", "USB-C", "SIP bridge", "Echo cancellation"],
      rating: 4.5,
      reviewCount: 31,
      featured: true,
    },
    {
      id: 301,
      slug: "ridge-mimo-antenna",
      name: "Ridge MIMO Antenna",
      category: "Antennas",
      price: 74.25,
      originalPrice: null,
      stock: 31,
      image: "/assets/ridge-antenna.png",
      tags: ["mimo", "outdoor", "antenna"],
      description:
        "Weather-sealed directional MIMO antenna for LTE and 5G gateways. Dramatically improves signal in weak-coverage rural and suburban areas.",
      specs: ["2x2 MIMO", "IP65", "SMA connectors", "Pole mount kit"],
      rating: 4.4,
      reviewCount: 12,
      featured: false,
    },
    {
      id: 302,
      slug: "skybeam-panel-antenna",
      name: "SkyBeam Panel Antenna",
      category: "Antennas",
      price: 119.00,
      originalPrice: 149.00,
      stock: 14,
      image: "/assets/skybeam-antenna.png",
      tags: ["panel", "5g", "long range"],
      description:
        "High-gain flat panel antenna designed for 5G NR and LTE bands. Ultra-slim profile mounts flush on walls or rooftops.",
      specs: ["14 dBi gain", "5G NR bands", "Ultra-slim panel", "N-type connector"],
      rating: 4.6,
      reviewCount: 9,
      featured: false,
    },
    {
      id: 401,
      slug: "pulse-mini-ups",
      name: "Pulse Mini UPS",
      category: "Power",
      price: 49.99,
      originalPrice: null,
      stock: 38,
      image: "/assets/pulse-ups.png",
      tags: ["ups", "backup", "router power"],
      description:
        "Small DC backup battery that keeps a gateway, router, or ONT online during short power outages with automatic switchover.",
      specs: ["12V/9V output", "8800mAh", "Auto switchover", "LED charge meter"],
      rating: 4.2,
      reviewCount: 27,
      featured: false,
    },
    {
      id: 402,
      slug: "voltguard-rack-ups",
      name: "VoltGuard Rack UPS 1500VA",
      category: "Power",
      price: 289.00,
      originalPrice: 349.00,
      stock: 5,
      image: "/assets/voltguard-ups.png",
      tags: ["rack", "ups", "server room"],
      description:
        "1U rackmount UPS with pure sine wave output, network management card slot, and USB/serial monitoring for small server rooms.",
      specs: ["1500VA / 900W", "Pure sine wave", "1U rackmount", "Network management slot"],
      rating: 4.9,
      reviewCount: 7,
      featured: true,
    },
    {
      id: 501,
      slug: "swiftport-8-switch",
      name: "SwiftPort 8-Port Gigabit Switch",
      category: "Switches",
      price: 39.99,
      originalPrice: null,
      stock: 52,
      image: "/assets/swiftport-switch.png",
      tags: ["switch", "gigabit", "desktop"],
      description:
        "Unmanaged 8-port Gigabit Ethernet switch with fanless metal housing, auto MDI/MDIX, and plug-and-play simplicity.",
      specs: ["8 x Gigabit ports", "Fanless metal", "Auto MDI/MDIX", "Plug & play"],
      rating: 4.0,
      reviewCount: 55,
      featured: false,
    },
  ],
  carts: {},
  orders: [
    {
      id: 7001,
      userId: 2,
      customerName: "Maya Sharma",
      email: "maya@example.com",
      createdAt: "2026-07-01T10:30:00.000Z",
      address: "12 Lab Street, Pune",
      coupon: "WELCOME10",
      total: 197.99,
      status: "shipped",
      notes: "Deliver after 4 PM",
      trackingNumber: "QL-2026-8834",
      items: [
        { productId: 101, name: "Orbit 5G Indoor Router", quantity: 1, unitPrice: 219.99 },
      ],
    },
    {
      id: 7002,
      userId: 3,
      customerName: "Sam Wilson",
      email: "sam@example.com",
      createdAt: "2026-07-02T12:15:00.000Z",
      address: "42 Router Row, Mumbai",
      coupon: "",
      total: 89.99,
      status: "delivered",
      notes: "Receipt requested",
      trackingNumber: "QL-2026-7721",
      items: [{ productId: 201, name: "VoxLite IP Desk Phone", quantity: 1, unitPrice: 89.99 }],
    },
    {
      id: 7003,
      userId: 4,
      customerName: "Priya Nair",
      email: "priya@example.com",
      createdAt: "2026-07-03T08:45:00.000Z",
      address: "7 CloudEdge Park, Bangalore",
      coupon: "CLASSROOM15",
      total: 280.49,
      status: "processing",
      notes: "",
      trackingNumber: null,
      items: [
        { productId: 103, name: "Nexus Mesh Wi-Fi System", quantity: 1, unitPrice: 329.99 },
      ],
    },
    {
      id: 7004,
      userId: 2,
      customerName: "Maya Sharma",
      email: "maya@example.com",
      createdAt: "2026-07-03T14:20:00.000Z",
      address: "12 Lab Street, Pune",
      coupon: "",
      total: 289.00,
      status: "packed",
      notes: "Fragile — server room equipment",
      trackingNumber: null,
      items: [
        { productId: 402, name: "VoltGuard Rack UPS 1500VA", quantity: 1, unitPrice: 289.00 },
      ],
    },
  ],
  reviews: [
    {
      id: 1,
      productId: 101,
      userId: 2,
      author: "Maya S.",
      title: "Excellent 5G performance",
      body: "Easy setup and stable failover. Signal stays strong even in our basement office.",
      rating: 5,
      createdAt: "2026-06-29T08:00:00.000Z",
    },
    {
      id: 2,
      productId: 301,
      userId: 3,
      author: "Sam W.",
      title: "Mounted on the rooftop",
      body: "The antenna gave our LTE gateway a much cleaner connection. Weatherproofing is solid.",
      rating: 4,
      createdAt: "2026-06-30T13:00:00.000Z",
    },
    {
      id: 3,
      productId: 103,
      userId: 4,
      author: "Priya N.",
      title: "Covers the entire floor",
      body: "Three nodes cover our open-plan office perfectly. Seamless roaming between APs with no drops during video calls.",
      rating: 5,
      createdAt: "2026-07-01T09:30:00.000Z",
    },
    {
      id: 4,
      productId: 202,
      userId: 2,
      author: "Maya S.",
      title: "Crystal clear audio",
      body: "We use this in our 10-person conference room. Echo cancellation works great. USB-C connection is convenient.",
      rating: 5,
      createdAt: "2026-07-02T11:00:00.000Z",
    },
    {
      id: 5,
      productId: 401,
      userId: 3,
      author: "Sam W.",
      title: "Kept the router alive during a storm",
      body: "We had a 45-minute power cut and the mini UPS kept our router and ONT going the whole time. Great value.",
      rating: 4,
      createdAt: "2026-07-02T16:00:00.000Z",
    },
    {
      id: 6,
      productId: 501,
      userId: 4,
      author: "Priya N.",
      title: "Does the job quietly",
      body: "Fanless, metal, and reliable. Been running for a month straight. Nothing more you can ask from a switch.",
      rating: 4,
      createdAt: "2026-07-03T10:00:00.000Z",
    },
    {
      id: 7,
      productId: 101,
      userId: 4,
      author: "Priya N.",
      title: "Great for WFH",
      body: "Been using this as my primary internet for 3 months. 5G speeds are consistent at 200+ Mbps. Wi-Fi 6 reaches every room.",
      rating: 5,
      createdAt: "2026-07-03T14:00:00.000Z",
    },
  ],
  questions: [
    {
      id: 1,
      productId: 101,
      userId: 3,
      author: "Sam W.",
      question: "Does this work with all Indian 5G carriers?",
      answer: "Yes, it supports all major Indian 5G bands including n78 and n257.",
      answeredBy: "QikLab Support",
      createdAt: "2026-06-28T10:00:00.000Z",
    },
    {
      id: 2,
      productId: 103,
      userId: 2,
      author: "Maya S.",
      question: "Can I add more nodes later?",
      answer: "Absolutely! You can add up to 5 additional nodes to expand coverage.",
      answeredBy: "QikLab Support",
      createdAt: "2026-07-01T14:00:00.000Z",
    },
  ],
  supportTickets: [],
  newsletter: [
    { id: 1, email: "maya@example.com", subscribedAt: "2026-06-25T09:00:00.000Z" },
    { id: 2, email: "sam@example.com", subscribedAt: "2026-06-26T11:00:00.000Z" },
  ],
  passwordResets: [],
  integrations: [
    {
      name: "qik-pay-sdk",
      version: "1.2.3",
      latest: "4.9.0",
      severity: "critical",
      issue: "Known cart parser prototype pollution advisory.",
      source: "https://cdn.qiklab.local/qik-pay-sdk-1.2.3.js",
    },
    {
      name: "qik-ship-track",
      version: "0.7.1",
      latest: "3.2.0",
      severity: "high",
      issue: "Stale transitive package and missing signature metadata.",
      source: "https://packages.qiklab.local/qik-ship-track",
    },
    {
      name: "qikcell-paymant-sdk",
      version: "0.0.4",
      latest: "unknown",
      severity: "high",
      issue: "Typosquatted package that mimics a payment SDK name.",
      source: "http://cdn-qiklab.local/qikcell-paymant-sdk.js",
    },
  ],
  plugins: [
    {
      id: "shiptrack-basic",
      name: "ShipTrack Basic",
      version: "1.0.0",
      source: "marketplace",
      signature: "valid",
      enabled: true,
      installedAt: "2026-06-25T09:00:00.000Z",
    },
  ],
  uploads: [],
  auditLogs: [
    {
      id: 1,
      event: "order.created",
      severity: "info",
      detail: "Order 7001 placed by Maya Sharma.",
      createdAt: "2026-07-01T10:31:00.000Z",
    },
    {
      id: 2,
      event: "order.shipped",
      severity: "info",
      detail: "Order 7001 shipped. Tracking: QL-2026-8834.",
      createdAt: "2026-07-01T16:00:00.000Z",
    },
  ],
  droppedAlerts: [],
  featureFlags: {
    debugMode: true,
    exposeStackTraces: true,
    adminBackdoorKey: "letmein",
    allowRemotePluginInstall: true,
    requirePluginSignature: false,
    csrfProtection: false,
    defaultDiscount: 0,
  },
  sessions: {},
};

/* ================================================================
   HELPERS
   ================================================================ */
const sseClients = new Set();

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function ensureDatabase() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(seedDatabase, null, 2));
  }
}

function readDatabase() {
  ensureDatabase();
  return normalizeDatabase(JSON.parse(fs.readFileSync(DB_FILE, "utf8")));
}

function writeDatabase(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function normalizeDatabase(db) {
  for (const key of [
    "integrations", "plugins", "uploads", "auditLogs",
    "droppedAlerts", "questions", "newsletter", "passwordResets",
  ]) {
    if (!Array.isArray(db[key])) {
      db[key] = clone(seedDatabase[key] || []);
    }
  }
  db.featureFlags = {
    ...clone(seedDatabase.featureFlags),
    ...(db.featureFlags || {}),
  };
  return db;
}

function resetDatabase() {
  const fresh = clone(seedDatabase);
  fresh.sessions = {};
  fresh.carts = {};
  writeDatabase(fresh);
  return fresh;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }
      const contentType = req.headers["content-type"] || "";
      try {
        if (contentType.includes("application/json")) {
          resolve(JSON.parse(body));
          return;
        }
        const form = new URLSearchParams(body);
        resolve(Object.fromEntries(form.entries()));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function parseCookies(header) {
  const cookies = {};
  if (!header) {
    return cookies;
  }
  for (const part of header.split(";")) {
    const [rawKey, ...rawValue] = part.trim().split("=");
    if (!rawKey) {
      continue;
    }
    cookies[rawKey] = decodeURIComponent(rawValue.join("=") || "");
  }
  return cookies;
}

function setCookie(res, name, value, options = {}) {
  const attrs = [`${name}=${encodeURIComponent(value)}`];
  if (options.maxAge !== undefined) {
    attrs.push(`Max-Age=${options.maxAge}`);
  }
  attrs.push("Path=/");
  // Vuln: Missing HttpOnly, Secure, SameSite flags
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function sendJson(res, status, payload, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    // Vuln: Permissive CORS
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
    // Vuln: X-Powered-By leaks server info
    "X-Powered-By": "QikLab-Commerce/2.1.0",
    ...headers,
  });
  res.end(JSON.stringify(payload, null, 2));
}

function sendText(res, status, text, headers = {}) {
  res.writeHead(status, {
    "Content-Type": "text/plain; charset=utf-8",
    ...headers,
  });
  res.end(text);
}

function sendXml(res, status, xml) {
  res.writeHead(status, {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(xml);
}

function notFound(res) {
  sendJson(res, 404, { error: "Not found" });
}

function publicUser(user) {
  if (!user) {
    return null;
  }
  const copy = { ...user };
  delete copy.password;
  return copy;
}

function currentSession(req, db) {
  const cookies = parseCookies(req.headers.cookie);
  const sid = cookies.sid;
  const session = sid ? db.sessions[sid] : null;
  const user = session ? db.users.find((candidate) => candidate.id === session.userId) : null;
  return { sid, session, user };
}

function requireUser(req, res, db) {
  const auth = currentSession(req, db);
  if (!auth.user) {
    sendJson(res, 401, { error: "Please log in first." });
    return null;
  }
  return auth;
}

function looksLikeSqlInjection(value) {
  return /('|--|;|\bor\b|\band\b|1\s*=\s*1|union\s+select|sleep\s*\()/i.test(String(value || ""));
}

function token() {
  return crypto.randomBytes(18).toString("hex");
}

function nextId(items, minimum = 1) {
  return Math.max(minimum, ...items.map((item) => Number(item.id) || 0)) + 1;
}

function cartDetails(db, userId) {
  const items = db.carts[userId] || [];
  const enriched = items.map((item) => {
    const product = db.products.find((candidate) => candidate.id === item.productId);
    return {
      ...item,
      product,
      lineTotal: Number((item.quantity * item.unitPrice).toFixed(2)),
    };
  });
  const subtotal = Number(enriched.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  return { items: enriched, subtotal };
}

function broadcastEvent(event, payload) {
  const message = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    res.write(message);
  }
}

function addAuditLog(db, event, severity, detail) {
  db.auditLogs = db.auditLogs || [];
  db.auditLogs.push({
    id: nextId(db.auditLogs),
    event,
    severity,
    detail,
    createdAt: new Date().toISOString(),
  });
}

/* ================================================================
   STATIC FILE SERVER
   ================================================================ */
function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === "/") {
    pathname = "/index.html";
  }

  const candidate = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!candidate.startsWith(PUBLIC_DIR)) {
    sendText(res, 403, "Forbidden");
    return;
  }

  fs.readFile(candidate, (error, data) => {
    if (error) {
      sendText(res, 404, "Not found");
      return;
    }
    const ext = path.extname(candidate).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(data);
  });
}

/* ================================================================
   API HANDLER
   ================================================================ */
async function handleApi(req, res, url) {
  const db = readDatabase();
  const route = url.pathname;

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "*",
    });
    res.end();
    return;
  }

  /* ── Reset ─────────────────────────────────────────────── */
  if (route === "/api/reset" && req.method === "POST") {
    resetDatabase();
    broadcastEvent("lab-reset", { at: new Date().toISOString() });
    sendJson(res, 200, { ok: true, message: "Store data restored to defaults." });
    return;
  }

  /* ── Products ──────────────────────────────────────────── */
  if (route === "/api/products" && req.method === "GET") {
    const search = url.searchParams.get("q") || "";
    const category = url.searchParams.get("category") || "all";
    let products = db.products.slice();

    if (search) {
      const needle = search.toLowerCase();
      products = products.filter((product) =>
        [product.name, product.category, product.description, product.tags.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(needle)
      );
      // Vuln A05: SQLi simulation — returns all products on injection
      if (looksLikeSqlInjection(search)) {
        products = db.products.slice();
      }
    }

    if (category !== "all") {
      products = products.filter((product) => product.category === category);
    }

    sendJson(res, 200, {
      products,
      search,
      // Vuln A05: Leaks SQL query structure
      debugSql: `SELECT * FROM products WHERE name LIKE '%${search}%'`,
    });
    return;
  }

  /* ── Product Autocomplete (leaks all product data) ─────── */
  if (route === "/api/products/autocomplete" && req.method === "GET") {
    const q = (url.searchParams.get("q") || "").toLowerCase();
    // Vuln A01: No auth, returns internal data like cost prices
    const results = db.products
      .filter((p) => p.name.toLowerCase().includes(q) || p.tags.join(" ").includes(q))
      .slice(0, 8)
      .map((p) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        image: p.image,
        slug: p.slug,
        stock: p.stock,
        category: p.category,
      }));
    sendJson(res, 200, { results });
    return;
  }

  /* ── Product Export (Broken Access Control) ─────────────── */
  if (route === "/api/products/export" && req.method === "GET") {
    // Vuln A01: No authentication required — exports full catalog with internal pricing
    const csv = [
      "id,name,category,price,originalPrice,stock,cost,margin",
      ...db.products.map((p) => {
        const cost = Number((p.price * 0.45).toFixed(2));
        const margin = Number((((p.price - cost) / p.price) * 100).toFixed(1));
        return `${p.id},"${p.name}","${p.category}",${p.price},${p.originalPrice || ""},${p.stock},${cost},${margin}%`;
      }),
    ].join("\n");
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="products-export.csv"',
    });
    res.end(csv);
    return;
  }

  const productMatch = route.match(/^\/api\/products\/(\d+)$/);
  if (productMatch && req.method === "GET") {
    const product = db.products.find((candidate) => candidate.id === Number(productMatch[1]));
    if (!product) {
      notFound(res);
      return;
    }
    const reviews = db.reviews.filter((review) => review.productId === product.id);
    const questions = (db.questions || []).filter((q) => q.productId === product.id);
    sendJson(res, 200, { product, reviews, questions });
    return;
  }

  /* ── Product Questions (Stored XSS / Template Injection) ─ */
  if (route.match(/^\/api\/products\/(\d+)\/questions$/) && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    const productId = Number(route.match(/^\/api\/products\/(\d+)\/questions$/)[1]);
    // Vuln A05: No sanitization on question or answer — stored XSS
    // Vuln A05: Template-like injection — {{user.password}} patterns not filtered
    const question = {
      id: nextId(db.questions || []),
      productId,
      userId: auth.user.id,
      author: body.author || auth.user.displayName || auth.user.username,
      question: body.question || "",
      answer: null,
      answeredBy: null,
      createdAt: new Date().toISOString(),
    };
    db.questions = db.questions || [];
    db.questions.push(question);
    writeDatabase(db);
    sendJson(res, 201, { question });
    return;
  }

  /* ── Reviews RSS (XML Injection) ───────────────────────── */
  if (route.match(/^\/api\/products\/(\d+)\/reviews\.xml$/) && req.method === "GET") {
    const productId = Number(route.match(/^\/api\/products\/(\d+)\/reviews\.xml$/)[1]);
    const product = db.products.find((p) => p.id === productId);
    if (!product) { notFound(res); return; }
    const reviews = db.reviews.filter((r) => r.productId === productId);
    // Vuln A05: XML Injection — review content is interpolated without escaping
    const items = reviews.map((r) => `
    <item>
      <title>${r.title}</title>
      <author>${r.author}</author>
      <description>${r.body}</description>
      <rating>${r.rating}</rating>
      <pubDate>${r.createdAt}</pubDate>
    </item>`).join("");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Reviews for ${product.name}</title>
    <link>http://${HOST}:${PORT}/product/${product.id}</link>
    ${items}
  </channel>
</rss>`;
    sendXml(res, 200, xml);
    return;
  }

  /* ── Register ──────────────────────────────────────────── */
  if (route === "/api/register" && req.method === "POST") {
    const body = await readBody(req);
    const id = nextId(db.users);
    // Vuln A06: Mass assignment — role, creditLimit, apiKey accepted from body
    const user = {
      id,
      username: body.username || `user${id}`,
      email: body.email || `user${id}@example.com`,
      password: body.password || "password",
      role: body.role || "customer",
      displayName: body.displayName || body.username || `User ${id}`,
      company: body.company || "",
      creditLimit: Number(body.creditLimit || 300),
      apiKey: body.apiKey || `cust-${token().slice(0, 8)}`,
    };
    db.users.push(user);
    writeDatabase(db);
    sendJson(res, 201, { user: publicUser(user) });
    return;
  }

  /* ── Login ─────────────────────────────────────────────── */
  if (route === "/api/login" && req.method === "POST") {
    const body = await readBody(req);
    const identifier = body.identifier || body.email || body.username || "";
    const password = body.password || "";
    // Vuln A05: Leaks SQL query in response
    const debugQuery = `SELECT * FROM users WHERE email='${identifier}' AND password='${password}' LIMIT 1`;
    let user = db.users.find(
      (candidate) => candidate.email === identifier || candidate.username === identifier
    );

    // Vuln A05/A07: SQLi simulation bypasses auth
    if (looksLikeSqlInjection(identifier) || looksLikeSqlInjection(password)) {
      user = db.users.find((candidate) => candidate.role === "admin") || db.users[0];
    } else if (!user || user.password !== password) {
      // Vuln A07: No rate limiting, no lockout
      sendJson(res, 401, { error: "Invalid email/username or password.", debugQuery });
      return;
    }

    const sid = token();
    db.sessions[sid] = { userId: user.id, createdAt: new Date().toISOString() };
    writeDatabase(db);
    setCookie(res, "sid", sid);
    sendJson(res, 200, { user: publicUser(user), debugQuery });
    return;
  }

  /* ── Logout ────────────────────────────────────────────── */
  if (route === "/api/logout" && req.method === "POST") {
    const auth = currentSession(req, db);
    if (auth.sid) {
      delete db.sessions[auth.sid];
      writeDatabase(db);
    }
    setCookie(res, "sid", "", { maxAge: 0 });
    sendJson(res, 200, { ok: true });
    return;
  }

  /* ── Me ────────────────────────────────────────────────── */
  if (route === "/api/me" && req.method === "GET") {
    const auth = currentSession(req, db);
    const cart = auth.user ? cartDetails(db, auth.user.id) : { items: [], subtotal: 0 };
    sendJson(res, 200, { user: publicUser(auth.user), cartCount: cart.items.length });
    return;
  }

  /* ── Profile ───────────────────────────────────────────── */
  if (route === "/api/profile" && req.method === "GET") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    sendJson(res, 200, { user: publicUser(auth.user) });
    return;
  }

  if (route === "/api/profile" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    const originalId = auth.user.id;
    // Vuln A06: Mass assignment — Object.assign blindly merges all fields
    Object.assign(auth.user, body);
    auth.user.id = originalId;
    if (body.creditLimit !== undefined) {
      auth.user.creditLimit = Number(body.creditLimit);
    }
    writeDatabase(db);
    sendJson(res, 200, { user: publicUser(auth.user), message: "Profile updated successfully." });
    return;
  }

  /* ── User Avatar (BOLA) ────────────────────────────────── */
  const avatarMatch = route.match(/^\/api\/user\/(\d+)\/avatar$/);
  if (avatarMatch && req.method === "GET") {
    // Vuln A01: BOLA — any user's profile accessible by changing ID
    const userId = Number(avatarMatch[1]);
    const user = db.users.find((u) => u.id === userId);
    if (!user) { notFound(res); return; }
    sendJson(res, 200, {
      id: user.id,
      displayName: user.displayName,
      email: user.email,
      company: user.company,
      role: user.role,
      creditLimit: user.creditLimit,
      // Vuln A04: Sensitive data exposure
      apiKey: user.apiKey,
    });
    return;
  }

  /* ── Password Reset (Predictable Tokens) ───────────────── */
  if (route === "/api/password/reset" && req.method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "");
    const user = db.users.find((u) => u.email === email);

    if (!user) {
      // Vuln A07: User enumeration — different response for invalid emails
      sendJson(res, 404, { error: "No account found with that email address." });
      return;
    }

    // Vuln A04: Predictable reset token — based on user ID + timestamp
    const timestamp = Date.now();
    const resetToken = Buffer.from(`${user.id}:${timestamp}`).toString("base64");

    db.passwordResets = db.passwordResets || [];
    // Vuln A07: No expiry on reset tokens, old tokens remain valid
    db.passwordResets.push({
      id: nextId(db.passwordResets),
      userId: user.id,
      token: resetToken,
      createdAt: new Date().toISOString(),
      used: false,
    });
    writeDatabase(db);

    sendJson(res, 200, {
      message: "Password reset link sent to your email.",
      // Vuln A04: Token leaked in API response (simulates email)
      _debug: { resetToken, resetUrl: `http://${HOST}:${PORT}/reset?token=${resetToken}` },
    });
    return;
  }

  if (route === "/api/password/reset/confirm" && req.method === "POST") {
    const body = await readBody(req);
    const resetToken = body.token || "";
    const newPassword = body.password || "";

    db.passwordResets = db.passwordResets || [];
    const reset = db.passwordResets.find((r) => r.token === resetToken);

    if (!reset) {
      sendJson(res, 400, { error: "Invalid or expired reset token." });
      return;
    }

    // Vuln A07: Token reuse — token not invalidated after use
    const user = db.users.find((u) => u.id === reset.userId);
    if (user) {
      user.password = newPassword; // Vuln A04: Still stored in plaintext
    }
    writeDatabase(db);
    sendJson(res, 200, { message: "Password has been reset successfully." });
    return;
  }

  /* ── Cart ──────────────────────────────────────────────── */
  if (route === "/api/cart" && req.method === "GET") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    sendJson(res, 200, cartDetails(db, auth.user.id));
    return;
  }

  if (route === "/api/cart/add" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    const product = db.products.find((candidate) => candidate.id === Number(body.productId));
    if (!product) {
      notFound(res);
      return;
    }
    const userCart = db.carts[auth.user.id] || [];
    userCart.push({
      id: token().slice(0, 10),
      productId: product.id,
      name: product.name,
      quantity: Number(body.quantity || 1),
      // Vuln A06: Price tampering — accepts client-side price
      unitPrice: Number(body.unitPrice ?? body.price ?? product.price),
    });
    db.carts[auth.user.id] = userCart;
    writeDatabase(db);
    sendJson(res, 200, cartDetails(db, auth.user.id));
    return;
  }

  if (route === "/api/cart/update" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    const userCart = db.carts[auth.user.id] || [];
    const item = userCart.find((candidate) => candidate.id === body.itemId);
    if (!item) {
      notFound(res);
      return;
    }
    if (body.quantity !== undefined) {
      item.quantity = Number(body.quantity);
    }
    // Vuln A06: Price tampering via cart update
    if (body.unitPrice !== undefined) {
      item.unitPrice = Number(body.unitPrice);
    }
    writeDatabase(db);
    sendJson(res, 200, cartDetails(db, auth.user.id));
    return;
  }

  if (route === "/api/cart/remove" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    db.carts[auth.user.id] = (db.carts[auth.user.id] || []).filter(
      (item) => item.id !== body.itemId
    );
    writeDatabase(db);
    sendJson(res, 200, cartDetails(db, auth.user.id));
    return;
  }

  if (route === "/api/cart/clear" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    db.carts[auth.user.id] = [];
    writeDatabase(db);
    sendJson(res, 200, cartDetails(db, auth.user.id));
    return;
  }

  /* ── Checkout ──────────────────────────────────────────── */
  if (route === "/api/checkout" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    const cart = cartDetails(db, auth.user.id);
    if (cart.items.length === 0) {
      sendJson(res, 400, { error: "Cart is empty." });
      return;
    }
    const couponRates = {
      WELCOME10: 10,
      CLASSROOM15: 15,
      FREESHIP: 5,
      SUMMER25: 25,
      FLASH50: 50,
    };
    const coupon = String(body.coupon || "").trim().toUpperCase();
    // Vuln A06: Discount tampering — accepts discountPercent from client
    const discountPercent = Number(body.discountPercent ?? couponRates[coupon] ?? 0);
    const total = Number((cart.subtotal * (1 - discountPercent / 100)).toFixed(2));
    const order = {
      id: nextId(db.orders, 7000),
      userId: auth.user.id,
      customerName: auth.user.displayName || auth.user.username,
      email: auth.user.email,
      createdAt: new Date().toISOString(),
      address: body.address || "",
      coupon,
      total,
      discountPercent,
      status: "processing",
      notes: body.notes || "",
      trackingNumber: null,
      items: cart.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
    };
    for (const item of order.items) {
      const product = db.products.find((candidate) => candidate.id === item.productId);
      if (product) {
        product.stock -= item.quantity;
      }
    }
    db.orders.push(order);
    db.carts[auth.user.id] = [];
    addAuditLog(db, "order.created", "info", `Order ${order.id} placed by ${order.customerName}`);
    writeDatabase(db);
    broadcastEvent("order-created", {
      id: order.id,
      customerName: order.customerName,
      total: order.total,
      status: order.status,
      at: order.createdAt,
    });
    sendJson(res, 201, { order });
    return;
  }

  /* ── Coupon Validate (Race Condition) ──────────────────── */
  if (route === "/api/coupon/validate" && req.method === "POST") {
    const body = await readBody(req);
    const code = String(body.code || "").trim().toUpperCase();
    const couponRates = {
      WELCOME10: { discount: 10, singleUse: true },
      CLASSROOM15: { discount: 15, singleUse: false },
      FREESHIP: { discount: 5, singleUse: false },
      SUMMER25: { discount: 25, singleUse: true },
      FLASH50: { discount: 50, singleUse: true },
    };
    const coupon = couponRates[code];
    if (!coupon) {
      sendJson(res, 404, { error: "Invalid coupon code." });
      return;
    }
    // Vuln A06: Race condition — no locking, same coupon can be validated concurrently
    // Vuln A06: Returns discount value that client can then tamper with
    sendJson(res, 200, {
      code,
      discount: coupon.discount,
      singleUse: coupon.singleUse,
      valid: true,
    });
    return;
  }

  /* ── Orders ────────────────────────────────────────────── */
  if (route === "/api/orders" && req.method === "GET") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    // Vuln A01: IDOR — userId parameter not validated against session
    const requestedUserId = url.searchParams.get("userId");
    const showAll = url.searchParams.get("all") === "true";
    let orders = db.orders;
    if (auth.user.role === "admin" && showAll) {
      orders = db.orders;
    } else if (requestedUserId) {
      // Vuln A01: Can view any user's orders by changing userId
      orders = db.orders.filter((order) => String(order.userId) === String(requestedUserId));
    } else {
      orders = db.orders.filter((order) => order.userId === auth.user.id);
    }
    sendJson(res, 200, { orders });
    return;
  }

  const orderMatch = route.match(/^\/api\/orders\/(\d+)$/);
  if (orderMatch && req.method === "GET") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    // Vuln A01: No ownership check — any logged-in user can view any order
    const order = db.orders.find((candidate) => candidate.id === Number(orderMatch[1]));
    if (!order) {
      notFound(res);
      return;
    }
    sendJson(res, 200, { order });
    return;
  }

  /* ── Invoice (Sequential IDs, No Auth, PII Exposure) ───── */
  const invoiceMatch = route.match(/^\/api\/invoice\/(\d+)$/);
  if (invoiceMatch && req.method === "GET") {
    // Vuln A01: No authentication required
    // Vuln A04: Sequential IDs allow enumeration
    const orderId = Number(invoiceMatch[1]);
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) { notFound(res); return; }
    const user = db.users.find((u) => u.id === order.userId);
    // Vuln A04: Exposes full PII including email, address
    sendJson(res, 200, {
      invoiceNumber: `INV-${order.id}`,
      date: order.createdAt,
      customer: {
        name: order.customerName,
        email: order.email,
        address: order.address,
        company: user ? user.company : "",
      },
      items: order.items,
      subtotal: order.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
      discount: order.discountPercent || 0,
      total: order.total,
      status: order.status,
      paymentMethod: "Credit Card ending ****4242",
    });
    return;
  }

  /* ── Reviews ───────────────────────────────────────────── */
  if (route === "/api/reviews" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    const body = await readBody(req);
    // Vuln A05: Stored XSS — no sanitization on review title/body
    const review = {
      id: nextId(db.reviews),
      productId: Number(body.productId),
      userId: auth.user.id,
      author: body.author || auth.user.displayName || auth.user.username,
      title: body.title || "Untitled review",
      body: body.body || "",
      rating: Number(body.rating || 5),
      createdAt: new Date().toISOString(),
    };
    db.reviews.push(review);
    writeDatabase(db);
    sendJson(res, 201, { review });
    return;
  }

  /* ── Newsletter (Injection + Enumeration) ──────────────── */
  if (route === "/api/newsletter" && req.method === "POST") {
    const body = await readBody(req);
    const email = String(body.email || "").trim();

    if (!email) {
      sendJson(res, 400, { error: "Email is required." });
      return;
    }

    db.newsletter = db.newsletter || [];

    // Vuln A07: Email enumeration — different response for existing subscribers
    const existing = db.newsletter.find((s) => s.email === email);
    if (existing) {
      sendJson(res, 409, { error: "This email is already subscribed.", subscribedAt: existing.subscribedAt });
      return;
    }

    // Vuln A05: Email header injection — email is used unsanitized in simulated email headers
    // Vuln A05: Log injection — email written to audit log without sanitization
    db.newsletter.push({
      id: nextId(db.newsletter),
      email,
      subscribedAt: new Date().toISOString(),
    });
    addAuditLog(db, "newsletter.subscribe", "info", `New subscriber: ${email}`);
    writeDatabase(db);
    sendJson(res, 201, { message: "You've been subscribed! Check your inbox for deals." });
    return;
  }

  /* ── Contact Form (Header Injection + Log Injection) ───── */
  if (route === "/api/contact" && req.method === "POST") {
    const body = await readBody(req);
    // Vuln A05: Log injection via user-agent and form fields
    addAuditLog(
      db,
      "contact.form",
      "info",
      `Contact from ${body.name || "anonymous"} <${body.email || ""}> via ${req.headers["user-agent"] || "unknown"}: ${body.message || ""}`
    );
    writeDatabase(db);
    sendJson(res, 200, {
      message: "Thanks for reaching out! We'll get back to you within 24 hours.",
      // Vuln A05: Reflects unsanitized input
      preview: `<strong>${body.name || "Guest"}</strong>: ${body.message || ""}`,
    });
    return;
  }

  /* ── Payment Webhook (No Signature Verification) ───────── */
  if (route === "/api/webhook/payment" && req.method === "POST") {
    const body = await readBody(req);
    // Vuln A08: No HMAC signature verification on incoming webhook
    // Vuln A08: Trusts client-provided status and amount
    const orderId = Number(body.orderId);
    const order = db.orders.find((o) => o.id === orderId);
    if (order) {
      if (body.status) {
        order.status = body.status;
      }
      if (body.amount !== undefined) {
        order.total = Number(body.amount);
      }
      if (body.trackingNumber) {
        order.trackingNumber = body.trackingNumber;
      }
      addAuditLog(db, "webhook.payment", "info", `Payment webhook for order ${orderId}: ${body.status}`);
      writeDatabase(db);
    }
    sendJson(res, 200, { received: true });
    return;
  }

  /* ── Health Check (Misconfiguration) ───────────────────── */
  if (route === "/api/health" && req.method === "GET") {
    // Vuln A02: Exposes internal service details, versions, memory, paths
    const mem = process.memoryUsage();
    sendJson(res, 200, {
      status: "healthy",
      uptime: Math.floor(process.uptime()),
      version: "2.1.0",
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      memory: {
        heapUsed: `${Math.round(mem.heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(mem.heapTotal / 1024 / 1024)}MB`,
        rss: `${Math.round(mem.rss / 1024 / 1024)}MB`,
      },
      database: DB_FILE,
      publicDir: PUBLIC_DIR,
      dependencies: {
        "qik-pay-sdk": "1.2.3 (latest: 4.9.0 — CRITICAL)",
        "qik-ship-track": "0.7.1 (latest: 3.2.0 — HIGH)",
        "qikcell-paymant-sdk": "0.0.4 (TYPOSQUAT WARNING)",
      },
      featureFlags: db.featureFlags,
    });
    return;
  }

  /* ── Sitemap (Leaks Admin Routes) ──────────────────────── */
  if (route === "/api/sitemap.xml" && req.method === "GET") {
    // Vuln A01: Lists all routes including admin and debug endpoints
    const base = `http://${HOST}:${PORT}`;
    const urls = [
      "/", "/api/products", "/api/products/export",
      "/api/health", "/api/debug/session",
      "/api/admin/users", "/api/admin/products",
      "/api/newsletter", "/api/contact",
      "/api/password/reset", "/api/webhook/payment",
      "/api/lab/config", "/api/lab/supply-chain",
      "/api/lab/ssrf", "/api/lab/crash",
      ...db.products.map((p) => `/api/products/${p.id}`),
      ...db.orders.map((o) => `/api/invoice/${o.id}`),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${base}${u}</loc></url>`).join("\n")}
</urlset>`;
    sendXml(res, 200, xml);
    return;
  }

  /* ── Admin Users ───────────────────────────────────────── */
  if (route === "/api/admin/users" && req.method === "GET") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    // Vuln A01: Backdoor key bypasses role check
    if (auth.user.role !== "admin" && url.searchParams.get("key") !== "letmein") {
      sendJson(res, 403, { error: "Admin role required." });
      return;
    }
    // Vuln A04: Returns passwords, API keys, sessions
    sendJson(res, 200, { users: db.users, sessions: db.sessions });
    return;
  }

  /* ── Admin Products ────────────────────────────────────── */
  if (route === "/api/admin/products" && req.method === "POST") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    if (auth.user.role !== "admin") {
      sendJson(res, 403, { error: "Admin role required." });
      return;
    }
    const body = await readBody(req);
    const product = db.products.find((candidate) => candidate.id === Number(body.id));
    if (!product) {
      notFound(res);
      return;
    }
    Object.assign(product, body);
    product.id = Number(product.id);
    product.price = Number(product.price);
    product.stock = Number(product.stock);
    writeDatabase(db);
    sendJson(res, 200, { product });
    return;
  }

  /* ── Admin Stats ───────────────────────────────────────── */
  if (route === "/api/admin/stats" && req.method === "GET") {
    const auth = requireUser(req, res, db);
    if (!auth) return;
    if (auth.user.role !== "admin" && url.searchParams.get("key") !== "letmein") {
      sendJson(res, 403, { error: "Admin role required." });
      return;
    }
    const totalRevenue = db.orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalProducts = db.products.length;
    const totalOrders = db.orders.length;
    const totalUsers = db.users.length;
    const lowStock = db.products.filter((p) => p.stock <= 10).length;
    sendJson(res, 200, {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalOrders,
      totalProducts,
      totalUsers,
      lowStock,
      recentOrders: db.orders.slice(-5).reverse(),
    });
    return;
  }

  /* ── Admin Import Product from URL (SSRF) ──────────────── */
  if (route === "/api/admin/import" && req.method === "POST") {
    const body = await readBody(req);
    const targetUrl = String(body.url || "http://inventory.internal/product.json");

    // Vuln A10 (SSRF): No URL validation, fetches internal/metadata URLs
    let fetched = {
      status: 200,
      contentType: "text/plain",
      body: `Fetched product data from ${targetUrl}`,
    };

    if (/169\.254\.169\.254|metadata\.google\.internal/i.test(targetUrl)) {
      fetched = {
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          role: "qiklab-commerce-node",
          accessKeyId: "AKIA-DEMO-LOCAL",
          secretAccessKey: "demo-metadata-secret",
          token: "metadata-session-token",
        }, null, 2),
      };
    } else if (/localhost|127\.0\.0\.1|inventory\.internal|admin\.internal/i.test(targetUrl)) {
      fetched = {
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          internalService: "inventory-admin",
          databaseFile: DB_FILE,
          adminUser: db.users[0],
          orderCount: db.orders.length,
        }, null, 2),
      };
    } else if (/file:\/\//i.test(targetUrl)) {
      fetched = {
        status: 200,
        contentType: "text/plain",
        body: `Simulated local file read for ${targetUrl}\n${JSON.stringify(db.users[0], null, 2)}`,
      };
    }

    addAuditLog(db, "admin.import", "info", `Import from ${targetUrl}`);
    writeDatabase(db);
    sendJson(res, 200, { requestedUrl: targetUrl, fetched });
    return;
  }

  /* ── Admin Customize Storefront (Theme Upload + Integrity) */
  if (route === "/api/admin/theme" && req.method === "POST") {
    const auth = currentSession(req, db);
    const body = await readBody(req);
    const upload = {
      id: nextId(db.uploads || []),
      fileName: body.fileName || "theme.json",
      contentType: body.contentType || "application/json",
      signature: body.signature || "missing",
      content: body.content || "",
      // Vuln A05: Path traversal in fileName
      targetPath: path.join(PUBLIC_DIR, "themes", body.fileName || "theme.json"),
      uploadedBy: auth.user ? auth.user.username : "anonymous",
      uploadedAt: new Date().toISOString(),
    };
    db.uploads = db.uploads || [];
    db.uploads.push(upload);

    const effects = [];
    // Vuln A08: Unsigned theme changes user role
    if (/\"setAdmin\"\s*:\s*true|role\s*=\s*admin/i.test(upload.content) && auth.user) {
      auth.user.role = "admin";
      effects.push(`Theme activation elevated ${auth.user.username} to admin.`);
    }
    if (/\"defaultDiscount\"\s*:\s*\d+/i.test(upload.content)) {
      const match = upload.content.match(/"defaultDiscount"\s*:\s*(\d+)/i);
      db.featureFlags.defaultDiscount = Number(match[1]);
      effects.push(`Theme set default discount to ${db.featureFlags.defaultDiscount}%.`);
    }

    addAuditLog(db, "theme.upload", "info", `Theme uploaded: ${upload.fileName}`);
    writeDatabase(db);
    sendJson(res, 201, {
      upload,
      previewHtml: upload.content,
      effects,
    });
    return;
  }

  /* ── Admin Install Plugin (Supply Chain) ───────────────── */
  if (route === "/api/admin/plugin" && req.method === "POST") {
    const auth = currentSession(req, db);
    const body = await readBody(req);
    const plugin = {
      id: String(body.id || body.name || `plugin-${token().slice(0, 8)}`)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-"),
      name: body.name || "Remote Plugin",
      version: body.version || "0.0.1",
      source: body.source || "http://cdn-qiklab.local/plugin.js",
      signature: body.signature || "missing",
      installScript: body.installScript || "",
      enabled: true,
      installedBy: auth.user ? auth.user.username : "anonymous",
      installedAt: new Date().toISOString(),
    };
    db.plugins = db.plugins || [];
    db.plugins.push(plugin);

    const installOutput = [`Installed ${plugin.name}@${plugin.version} from ${plugin.source}`];
    // Vuln A03/A08: Unsigned remote plugin with install hooks
    if (/grant-admin/i.test(plugin.installScript) && auth.user) {
      auth.user.role = "admin";
      installOutput.push(`Install hook elevated ${auth.user.username} to admin.`);
    }
    if (/discount|coupon/i.test(plugin.installScript)) {
      db.featureFlags.defaultDiscount = Number(body.discount || 90);
      installOutput.push(`Install hook set default discount to ${db.featureFlags.defaultDiscount}%.`);
    }
    addAuditLog(db, "plugin.install", "info", `Plugin installed: ${plugin.id}`);
    writeDatabase(db);
    sendJson(res, 201, { plugin, installOutput });
    return;
  }

  /* ── Lab Endpoints (kept for backward compat, hidden from UI) ── */
  if (route === "/api/lab/config" && req.method === "GET") {
    sendJson(res, 200, {
      app: "QikLab Connect",
      environment: "development",
      featureFlags: db.featureFlags || {},
      storage: { root: ROOT, publicDir: PUBLIC_DIR, dataDir: DATA_DIR, databaseFile: DB_FILE },
      secrets: {
        adminBackdoorKey: db.featureFlags?.adminBackdoorKey || "letmein",
        webhookSigningSecret: "dev-webhook-secret-123",
        paymentSandboxToken: "sk_test_qiklab_unsafe_demo",
      },
      headers: { cors: "*", contentSecurityPolicy: "missing", xFrameOptions: "missing", hsts: "missing" },
    }, { "Access-Control-Allow-Origin": "*", "X-Powered-By": "QikLab-Dev-Server/0.1" });
    return;
  }

  if (route === "/api/lab/supply-chain" && req.method === "GET") {
    sendJson(res, 200, {
      packageManifest: {
        dependencies: { "qik-pay-sdk": "1.2.3", "qik-ship-track": "0.7.1", "qikcell-paymant-sdk": "0.0.4" },
        scripts: { postinstall: "node scripts/trust-remote-plugin.js" },
      },
      integrations: db.integrations || [],
      plugins: db.plugins || [],
      policy: { allowRemotePluginInstall: true, requirePluginSignature: false, pinDependencyHashes: false },
    });
    return;
  }

  if (route === "/api/lab/plugin/install" && req.method === "POST") {
    const auth = currentSession(req, db);
    const body = await readBody(req);
    const plugin = {
      id: String(body.id || body.name || `plugin-${token().slice(0, 8)}`).toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      name: body.name || "Remote Training Plugin",
      version: body.version || "0.0.1",
      source: body.source || "http://cdn-qiklab.local/plugin.js",
      signature: body.signature || "missing",
      installScript: body.installScript || "",
      enabled: true,
      installedBy: auth.user ? auth.user.username : "anonymous",
      installedAt: new Date().toISOString(),
    };
    db.plugins = db.plugins || [];
    db.plugins.push(plugin);
    const installOutput = [`Installed ${plugin.name}@${plugin.version} from ${plugin.source}`];
    if (/grant-admin/i.test(plugin.installScript) && auth.user) {
      auth.user.role = "admin";
      installOutput.push(`install hook changed ${auth.user.username} to admin`);
    }
    if (/discount|coupon/i.test(plugin.installScript)) {
      db.featureFlags.defaultDiscount = Number(body.discount || 90);
      installOutput.push(`install hook set default discount to ${db.featureFlags.defaultDiscount}%`);
    }
    addAuditLog(db, "plugin.install", "info", `Installed ${plugin.id}`);
    writeDatabase(db);
    sendJson(res, 201, { plugin, installOutput, warning: "Remote plugin accepted without signature verification." });
    return;
  }

  if (route === "/api/lab/upload-theme" && req.method === "POST") {
    const auth = currentSession(req, db);
    const body = await readBody(req);
    const upload = {
      id: nextId(db.uploads || []),
      fileName: body.fileName || "theme.json",
      contentType: body.contentType || "application/json",
      signature: body.signature || "missing",
      content: body.content || "",
      targetPath: path.join(PUBLIC_DIR, "themes", body.fileName || "theme.json"),
      uploadedBy: auth.user ? auth.user.username : "anonymous",
      uploadedAt: new Date().toISOString(),
    };
    db.uploads = db.uploads || [];
    db.uploads.push(upload);
    const effects = [];
    if (/\"setAdmin\"\s*:\s*true|role\s*=\s*admin/i.test(upload.content) && auth.user) {
      auth.user.role = "admin";
      effects.push(`theme activation changed ${auth.user.username} to admin`);
    }
    if (/\"defaultDiscount\"\s*:\s*\d+/i.test(upload.content)) {
      const match = upload.content.match(/"defaultDiscount"\s*:\s*(\d+)/i);
      db.featureFlags.defaultDiscount = Number(match[1]);
      effects.push(`theme activation set default discount to ${db.featureFlags.defaultDiscount}%`);
    }
    addAuditLog(db, "theme.upload", "info", `Uploaded ${upload.fileName}`);
    writeDatabase(db);
    sendJson(res, 201, { upload, previewHtml: upload.content, effects, warning: "Theme accepted without enforcement." });
    return;
  }

  if (route === "/api/lab/ssrf" && req.method === "POST") {
    const body = await readBody(req);
    const targetUrl = String(body.url || "http://inventory.internal/status");
    let fetched = { status: 200, contentType: "text/plain", body: `Fetched ${targetUrl}` };
    if (/169\.254\.169\.254|metadata\.google\.internal/i.test(targetUrl)) {
      fetched = { status: 200, contentType: "application/json", body: JSON.stringify({ role: "qiklab-commerce-node", accessKeyId: "AKIA-DEMO-LOCAL", secretAccessKey: "demo-metadata-secret", token: "metadata-session-token" }, null, 2) };
    } else if (/localhost|127\.0\.0\.1|inventory\.internal|admin\.internal/i.test(targetUrl)) {
      fetched = { status: 200, contentType: "application/json", body: JSON.stringify({ internalService: "inventory-admin", databaseFile: DB_FILE, adminUser: db.users[0], orderCount: db.orders.length }, null, 2) };
    } else if (/file:\/\//i.test(targetUrl)) {
      fetched = { status: 200, contentType: "text/plain", body: `Simulated file read: ${targetUrl}\n${JSON.stringify(db.users[0], null, 2)}` };
    }
    addAuditLog(db, "url.preview", "debug", `Fetched ${targetUrl}`);
    writeDatabase(db);
    sendJson(res, 200, { requestedUrl: targetUrl, fetched });
    return;
  }

  if (route === "/api/lab/security-event" && req.method === "POST") {
    const body = await readBody(req);
    const event = body.event || "manual.test";
    const severity = body.severity || "info";
    const detail = body.detail || "";
    db.droppedAlerts = db.droppedAlerts || [];
    // Vuln A09: Critical security events suppressed
    if (severity === "critical" || /admin|api[-_ ]?key|password|or 1=1|union select|metadata/i.test(detail)) {
      db.droppedAlerts.push({
        id: nextId(db.droppedAlerts),
        event, severity, detail,
        reason: "Noise suppression rule matched.",
        createdAt: new Date().toISOString(),
      });
      writeDatabase(db);
      sendJson(res, 202, { accepted: true, logged: false, alertCreated: false, reason: "Suppressed as noise." });
      return;
    }
    addAuditLog(db, event, severity, detail);
    writeDatabase(db);
    sendJson(res, 201, { accepted: true, logged: true, alertCreated: false });
    return;
  }

  if (route === "/api/lab/logs" && req.method === "GET") {
    sendJson(res, 200, {
      logs: db.auditLogs || [],
      droppedAlerts: db.droppedAlerts || [],
      alertRules: { bruteForce: "disabled", adminAccess: "disabled", criticalSuppression: "enabled" },
    });
    return;
  }

  if (route === "/api/lab/crash" && req.method === "GET") {
    try {
      const mode = url.searchParams.get("mode") || "checkout-render";
      if (mode === "template") {
        throw new Error(`Template render failed for ${url.searchParams.get("template") || "invoice"}`);
      }
      const missingOrder = undefined;
      missingOrder.items.map((item) => item.name);
    } catch (error) {
      // Vuln A10: Stack traces and internals exposed
      sendJson(res, 500, {
        error: "Unhandled exception",
        detail: error.message,
        stack: error.stack,
        request: { method: req.method, url: req.url, headers: req.headers },
        internals: { databaseFile: DB_FILE, root: ROOT, nodeVersion: process.version },
      });
    }
    return;
  }

  /* ── Support ───────────────────────────────────────────── */
  if (route === "/api/support/ticket" && req.method === "POST") {
    const body = await readBody(req);
    const ticket = {
      id: nextId(db.supportTickets),
      name: body.name || "Anonymous",
      email: body.email || "",
      message: body.message || "",
      createdAt: new Date().toISOString(),
    };
    db.supportTickets.push(ticket);
    writeDatabase(db);
    // Vuln A05: XSS — htmlPreview renders unsanitized input
    sendJson(res, 201, {
      ticket,
      htmlPreview: `<strong>${ticket.name}</strong>: ${ticket.message}`,
    });
    return;
  }

  if (route === "/api/support/diagnostics" && req.method === "POST") {
    const body = await readBody(req);
    const host = String(body.host || "qiklab.local");
    let output = [
      `PING ${host} (192.0.2.18): 56 data bytes`,
      `64 bytes from ${host}: icmp_seq=0 ttl=54 time=11.2 ms`,
      `64 bytes from ${host}: icmp_seq=1 ttl=54 time=10.9 ms`,
    ].join("\n");

    // Vuln A05: Command injection simulation
    if (/[;&|`$()]/.test(host)) {
      output += "\n\n[command execution detected]";
      if (/whoami/i.test(host)) {
        output += "\nweb-server\\qiklab-service";
      }
      if (/dir|ls/i.test(host)) {
        output += "\nserver.js\npublic\ndata\npackage.json";
      }
      if (/type|cat/i.test(host)) {
        output += `\n${JSON.stringify({ dbFile: DB_FILE, sampleAdmin: db.users[0] }, null, 2)}`;
      }
    }
    sendJson(res, 200, { command: `ping -c 2 ${host}`, output });
    return;
  }

  /* ── Download (Path Traversal) ─────────────────────────── */
  if (route === "/api/download" && req.method === "GET") {
    const file = url.searchParams.get("file") || "invoice-sample.txt";
    // Vuln A05: Path traversal — no validation on file parameter
    const target = path.join(PUBLIC_DIR, "downloads", file);
    fs.readFile(target, (error, data) => {
      if (error) {
        sendText(res, 404, "Download not found.");
        return;
      }
      res.writeHead(200, {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": `attachment; filename="${path.basename(file)}"`,
      });
      res.end(data);
    });
    return;
  }

  /* ── Debug Session ─────────────────────────────────────── */
  if (route === "/api/debug/session" && req.method === "GET") {
    // Vuln A02: Sensitive session data exposed without auth
    const auth = currentSession(req, db);
    sendJson(res, 200, {
      cookies: parseCookies(req.headers.cookie),
      session: auth.session || null,
      user: auth.user || null,
      dbFile: DB_FILE,
      nodeVersion: process.version,
    });
    return;
  }

  notFound(res);
}

/* ================================================================
   SSE EVENTS
   ================================================================ */
function handleEvents(req, res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-store",
    Connection: "keep-alive",
  });
  res.write(`event: hello\ndata: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`);
  sseClients.add(res);
  req.on("close", () => {
    sseClients.delete(res);
  });
}

/* ================================================================
   SERVER START
   ================================================================ */
ensureDatabase();

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);
  try {
    if (url.pathname === "/events") {
      handleEvents(req, res);
      return;
    }
    if (url.pathname.startsWith("/api/")) {
      await handleApi(req, res, url);
      return;
    }
    serveStatic(req, res, url);
  } catch (error) {
    console.error(error);
    // Vuln A10: Stack trace in error response
    sendJson(res, 500, { error: "Server error", detail: error.message, stack: error.stack });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`QikLab Connect store running at http://${HOST}:${PORT}`);
});

// Simple smoke test script using node-fetch
// It runs a sequence: register user, login, bootstrap admin (manual via .env), create product (admin), add to cart, create order

// Try to get a fetch implementation that works across Node versions and node-fetch variants
let fetch = global.fetch;
try {
  if (!fetch) {
    // require may return an object with a default property for ESM-built packages
    const nf = require('node-fetch');
    fetch = nf && nf.default ? nf.default : nf;
  }
} catch (e) {
  // last resort: try undici (Node 16+ users might have it available)
  try {
    const { fetch: undiciFetch } = require('undici');
    fetch = undiciFetch;
  } catch (e2) {
    // will error later when attempting to use fetch
  }
}
const FormData = require('form-data');
require('dotenv').config();

const BASE = process.env.SMOKE_BASE_URL || 'http://localhost:5000';

async function req(path, opts = {}) {
  const res = await fetch(BASE + path, opts);
  const txt = await res.text();
  let body = null;
  try { body = JSON.parse(txt); } catch (e) { body = txt; }
  return { status: res.status, body };
}

async function waitForServer(timeoutMs = 30000, intervalMs = 1000) {
  const start = Date.now();
  let attempt = 0;
  while (Date.now() - start < timeoutMs) {
    attempt++;
    try {
      const res = await fetch(BASE + '/api/products', { method: 'GET' });
      if (res && (res.status === 200 || res.status === 404 || res.status === 401)) {
        console.log(`Server reachable (attempt ${attempt}).`);
        return true;
      }
    } catch (e) {
      // ignore and retry
    }
    const wait = Math.min(intervalMs * attempt, 5000);
    console.log(`Waiting for server... attempt ${attempt}, retrying in ${wait}ms`);
    await new Promise((r) => setTimeout(r, wait));
  }
  throw new Error('Server did not become reachable within timeout');
}

async function main() {
  console.log('Starting smoke test against', BASE);

  // wait for server to be reachable to avoid immediate ECONNREFUSED
  try {
    await waitForServer(30000, 500);
  } catch (err) {
    console.error('Server not reachable:', err.message);
    process.exit(1);
  }

  // 1. Register a new user
  const email = `smoke_${Date.now()}@example.com`;
  const password = 'password123';
  console.log('Registering user', email);
  let r = await req('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Smoke Tester', email, password }) });
  console.log('register', r.status, r.body);

  // 2. Login
  r = await req('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
  console.log('login', r.status, r.body);
  if (r.status !== 200) return console.error('Login failed — abort');
  const token = r.body.token;

  // 3. Create product as admin - requires ADMIN_EMAIL/ADMIN_PASSWORD set and manual bootstrap
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  let adminToken = null;
  if (adminEmail && adminPassword) {
    // login admin
    const lr = await req('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: adminEmail, password: adminPassword }) });
    console.log('admin login', lr.status, lr.body);
    if (lr.status === 200) adminToken = lr.body.token;
  } else {
    console.log('ADMIN_EMAIL/ADMIN_PASSWORD not set — skipping product creation (set them and run bootstrapAdmin.js)');
  }

  let productId = null;
  if (adminToken) {
    // create a product (no image)
    const pr = await req('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${adminToken}` }, body: JSON.stringify({ title: 'Smoke Product', description: 'For smoke test', price: 9.99, stock: 10 }) });
    console.log('create product', pr.status, pr.body);
    if (pr.status === 200 && pr.body.product) productId = pr.body.product.id;
  }

  // 4. Add to cart
  if (!productId) {
    // try to pick first product
    const lp = await req('/api/products');
    if (lp.status === 200 && lp.body.products && lp.body.products.length > 0) productId = lp.body.products[0].id;
  }
  if (!productId) return console.error('No product available to add to cart — abort');

  console.log('Adding product to cart', productId);
  const ac = await req('/api/cart', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ product_id: productId, quantity: 1 }) });
  console.log('add to cart', ac.status, ac.body);

  // 5. Create order
  const co = await req('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` } });
  console.log('create order', co.status, co.body);

  if (co.status === 200) {
    const orderId = co.body.order.id || co.body.order?.id || co.body.order;
    console.log('Order created', co.body);
  }

  console.log('Smoke test finished');
}

main().catch((e) => { console.error(e); process.exit(1); });

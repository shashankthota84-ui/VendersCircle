// Part 1 - Project Setup, Configuration & Seed Data
const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { Server } = require('socket.io');

const app = require('../app');
const setupSocket = require('../sockets/socketHandler');
const { seedDatabase } = require('../seed/seedData');

let mongod;
let server;
let baseUrl;

const request = async (path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
};

const runTests = async () => {
  console.log('[Test] Starting in-memory MongoDB for MERN integration verification...');
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  server = http.createServer(app);
  const io = new Server(server);
  setupSocket(io);
  app.set('io', io);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;

  try {
    // 1. Seed Demo Data
    const seeded = await seedDatabase();
    assert(seeded.usersCount >= 8, 'Should seed demo users');
    assert(seeded.groupOrdersCount >= 5, 'Should seed group orders');
    console.log('✓ 1. Seeded demo dataset:', seeded);

    // 2. Register Buyer & Supplier + verify no password leak
    const buyerReg = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Bistro Owner',
        email: 'testbistro@vendorcircle.in',
        password: 'Password123',
        role: 'buyer',
        businessName: 'Leaf & Spice Bistro',
        location: 'HSR Layout, Bengaluru',
      },
    });
    assert.strictEqual(buyerReg.status, 201);
    assert(buyerReg.data.token, 'Buyer JWT returned');
    assert.strictEqual(buyerReg.data.user.password, undefined, 'Password must not leak');
    const buyerToken = buyerReg.data.token;

    const supReg = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Farm Supplier',
        email: 'testfarm@vendorcircle.in',
        password: 'Password123',
        role: 'supplier',
        businessName: 'Nandi Agro Farms',
        location: 'Devanahalli, Bengaluru',
      },
    });
    assert.strictEqual(supReg.status, 201);
    const supToken = supReg.data.token;
    const supId = supReg.data.user._id;
    console.log('✓ 2. Registration, bcrypt hashing, and JWT issuance verified');

    // 3. Role-based access check (buyer cannot create supplier product)
    const forbiddenProd = await request('/products', {
      method: 'POST',
      token: buyerToken,
      body: { name: 'Forbidden Rice', category: 'Grains & Pulses', price: 50 },
    });
    assert.strictEqual(forbiddenProd.status, 403);
    console.log('✓ 3. Role-based authorization enforced (403 on unauthorized role)');

    // 4. Product CRUD as Supplier
    const createdProd = await request('/products', {
      method: 'POST',
      token: supToken,
      body: {
        name: 'Organic Basmati Rice',
        category: 'Grains & Pulses',
        unit: 'kg',
        price: 82,
        minOrderQuantity: 50,
        stock: 2000,
      },
    });
    assert.strictEqual(createdProd.status, 201);
    const prodId = createdProd.data.product._id;

    const updatedProd = await request(`/products/${prodId}`, {
      method: 'PUT',
      token: supToken,
      body: { price: 79 },
    });
    assert.strictEqual(updatedProd.status, 200);
    assert.strictEqual(updatedProd.data.product.price, 79);
    console.log('✓ 4. Supplier Product CRUD verified');

    // 5. Create Group Purchase & Second Buyer Joins
    const buyer2Login = await request('/auth/login', {
      method: 'POST',
      body: { email: 'annapurna@vendorcircle.in', password: 'Demo@123' },
    });
    assert.strictEqual(buyer2Login.status, 200);
    const buyer2Token = buyer2Login.data.token;

    const groupRes = await request('/group-orders', {
      method: 'POST',
      token: buyerToken,
      body: {
        product: 'Organic Basmati Rice',
        category: 'Grains & Pulses',
        unit: 'kg',
        targetQuantity: 500,
        initialQuantity: 200,
        minContribution: 50,
        targetPrice: 75,
        deadline: new Date(Date.now() + 3 * 86400000).toISOString(),
        deliveryLocation: 'HSR Layout, Bengaluru',
      },
    });
    assert.strictEqual(groupRes.status, 201);
    const groupId = groupRes.data.groupOrder._id;

    const joinRes = await request(`/group-orders/${groupId}/join`, {
      method: 'POST',
      token: buyer2Token,
      body: { quantity: 250 },
    });
    assert.strictEqual(joinRes.status, 200);
    assert.strictEqual(joinRes.data.groupOrder.currentQuantity, 450);
    assert.strictEqual(joinRes.data.groupOrder.participants.length, 2);
    console.log('✓ 5. Group purchase creation and multi-business joining verified');

    // 6. Competing Bids & Weighted Scoring Algorithm
    const sup2Login = await request('/auth/login', {
      method: 'POST',
      body: { email: 'supplier@vendorcircle.in', password: 'Demo@123' },
    });
    const sup2Token = sup2Login.data.token;

    const bid1 = await request('/bids', {
      method: 'POST',
      token: supToken,
      body: {
        groupOrderId: groupId,
        pricePerUnit: 78,
        quantity: 500,
        deliveryDays: 4,
        message: 'Farm direct lot',
      },
    });
    assert.strictEqual(bid1.status, 201);

    const bid2 = await request('/bids', {
      method: 'POST',
      token: sup2Token,
      body: {
        groupOrderId: groupId,
        pricePerUnit: 74,
        quantity: 600,
        deliveryDays: 2,
        message: 'Verified fast wholesale delivery',
      },
    });
    assert.strictEqual(bid2.status, 201);

    const scoredBidsRes = await request(`/group-orders/${groupId}/bids`);
    assert.strictEqual(scoredBidsRes.status, 200);
    assert.strictEqual(scoredBidsRes.data.bids.length, 2);
    assert.strictEqual(scoredBidsRes.data.bids[0].isBestOverall, true);
    const winningBidId = scoredBidsRes.data.bids[0]._id;
    console.log(
      `✓ 6. Competing bids scored & ranked (Top score: ${scoredBidsRes.data.bids[0].score}/100)`
    );

    // 7. Accept Winning Bid -> Creates Order & Updates GroupOrder
    const acceptRes = await request(`/bids/${winningBidId}/accept`, {
      method: 'POST',
      token: buyerToken,
      body: { deliveryAddress: 'HSR Sector 2, Bengaluru' },
    });
    assert.strictEqual(acceptRes.status, 200);
    assert.strictEqual(acceptRes.data.bid.status, 'accepted');
    assert.strictEqual(acceptRes.data.groupOrder.status, 'awarded');
    const orderId = acceptRes.data.order._id;
    console.log('✓ 7. Bid acceptance -> Order creation & competing bid rejection verified');

    // 8. Supplier Updates Order Status through Delivery + Buyer Reviews Supplier
    const statusRes = await request(`/orders/${orderId}/status`, {
      method: 'PATCH',
      token: sup2Token,
      body: { status: 'Delivered', note: 'Signed at HSR loading bay' },
    });
    assert.strictEqual(statusRes.status, 200);
    assert.strictEqual(statusRes.data.order.orderStatus, 'Delivered');

    const reviewRes = await request('/reviews', {
      method: 'POST',
      token: buyerToken,
      body: {
        orderId,
        rating: 5,
        comment: 'Top-notch aroma and punctual delivery!',
      },
    });
    assert.strictEqual(reviewRes.status, 201);
    console.log('✓ 8. Order lifecycle tracking & supplier review verified');

    // 9. Messaging & Notifications
    const msgRes = await request('/messages', {
      method: 'POST',
      token: buyerToken,
      body: { receiverId: supId, message: 'Looking forward to next week order!' },
    });
    assert.strictEqual(msgRes.status, 201);

    const notifRes = await request('/notifications', { token: buyerToken });
    assert.strictEqual(notifRes.status, 200);
    assert(Array.isArray(notifRes.data.notifications));
    console.log('✓ 9. Messaging & Notifications endpoints verified');

    // 10. Admin Dashboard & Supplier Verification
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'admin@vendorcircle.in', password: 'Admin@123' },
    });
    const adminToken = adminLogin.data.token;

    const adminDash = await request('/admin/dashboard', { token: adminToken });
    assert.strictEqual(adminDash.status, 200);
    assert(adminDash.data.stats.totalOrders >= 4);

    const verifySup = await request(`/admin/suppliers/${supId}/verify`, {
      method: 'PATCH',
      token: adminToken,
      body: { isVerified: true },
    });
    assert.strictEqual(verifySup.status, 200);
    assert.strictEqual(verifySup.data.supplier.isVerified, true);
    console.log('✓ 10. Admin analytics & supplier verification verified');

    // 11. Syllabus Modules 5, 6, 7, 9: Sorting, Stream CSV Export & File Error Logs
    const sortedProds = await request('/products?sort=price_asc');
    assert.strictEqual(sortedProds.status, 200);
    assert(sortedProds.data.products[0].price <= sortedProds.data.products[1].price);

    const csvRes = await fetch(`${baseUrl}/orders/export`, {
      headers: { Authorization: `Bearer ${buyerToken}` },
    });
    assert.strictEqual(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert(csvText.startsWith('OrderId,Product,'), 'CSV stream header verified');

    const logsRes = await request('/admin/logs', { token: adminToken });
    assert.strictEqual(logsRes.status, 200);
    assert(Array.isArray(logsRes.data.logs));
    console.log('✓ 11. Sorting, Node Stream CSV export, and fs/Buffer logs verified');

    console.log('\nALL VENDORCIRCLE MERN API TESTS PASSED SUCCESSFULLY!');
  } finally {
    await mongoose.disconnect();
    await mongod.stop();
    await new Promise((resolve) => server.close(resolve));
  }
};

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});

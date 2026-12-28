// Part 1 (Rishi) - Server Setup, Configuration & Error Handling
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const GroupOrder = require('../models/GroupOrder');
const Bid = require('../models/Bid');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

const seedDatabase = async () => {
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    GroupOrder.deleteMany({}),
    Bid.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
    Message.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const salt = await bcrypt.genSalt(10);
  const demoPass = await bcrypt.hash('Demo@123', salt);
  const adminPass = await bcrypt.hash('Admin@123', salt);

  const users = await User.insertMany([
    {
      name: 'Aarav Mehta',
      email: 'buyer@vendorcircle.in',
      password: demoPass,
      phone: '+91 98450 11223',
      role: 'buyer',
      businessName: 'SpiceRoute Bistro',
      businessType: 'Restaurant',
      location: 'Indiranagar, Bengaluru',
      isVerified: true,
      rating: 4.8,
      description: 'Farm-to-table regional kitchen sourcing grains, oils, and fresh produce.',
    },
    {
      name: 'Priya Nair',
      email: 'annapurna@vendorcircle.in',
      password: demoPass,
      phone: '+91 98450 33445',
      role: 'buyer',
      businessName: 'Annapurna Grocers',
      businessType: 'Grocery Store',
      location: 'Jayanagar, Bengaluru',
      isVerified: true,
      rating: 4.9,
      description: 'Neighborhood organic and staple grocery store serving 600+ households.',
    },
    {
      name: 'Rohan Kapoor',
      email: 'chaicrumbs@vendorcircle.in',
      password: demoPass,
      phone: '+91 98450 55667',
      role: 'buyer',
      businessName: 'Chai & Crumbs Cafe',
      businessType: 'Cafe & Bakery',
      location: 'Koramangala, Bengaluru',
      isVerified: true,
      rating: 4.7,
      description: 'Artisanal cafe & bakery looking for wholesale coffee, flour, and eco-packaging.',
    },
    {
      name: 'Meera Iyer',
      email: 'greenbite@vendorcircle.in',
      password: demoPass,
      phone: '+91 98450 77889',
      role: 'buyer',
      businessName: 'GreenBite Boutique Hotel',
      businessType: 'Hotel',
      location: 'Whitefield, Bengaluru',
      isVerified: true,
      rating: 4.6,
      description: 'Eco-conscious hospitality kitchen ordering bulk staples weekly.',
    },
    {
      name: 'Vikram Deshmukh',
      email: 'supplier@vendorcircle.in',
      password: demoPass,
      phone: '+91 99001 22334',
      role: 'supplier',
      businessName: 'GreenLeaf Agro Suppliers',
      businessType: 'Agricultural Wholesale',
      location: 'Yeshwanthpur APMC, Bengaluru',
      distanceKm: 12,
      isVerified: true,
      rating: 4.8,
      reviewCount: 3,
      completedOrders: 48,
      reliabilityScore: 96,
      priceRange: '₹32 - ₹480',
      specialties: ['Grains & Pulses', 'Cooking Oils', 'Spices & Herbs'],
      description:
        'Direct-from-FPO agricultural wholesaler supplying premium basmati rice, cold-pressed oils, and whole spices across Karnataka.',
    },
    {
      name: 'Suresh Gowda',
      email: 'deccan@vendorcircle.in',
      password: demoPass,
      phone: '+91 99001 44556',
      role: 'supplier',
      businessName: 'Deccan Harvest Co.',
      businessType: 'Farm Collective Supplier',
      location: 'Mysuru Road, Bengaluru',
      distanceKm: 18,
      isVerified: true,
      rating: 4.7,
      reviewCount: 2,
      completedOrders: 34,
      reliabilityScore: 93,
      priceRange: '₹24 - ₹620',
      specialties: ['Fresh Vegetables', 'Organic Produce', 'Grains & Pulses'],
      description:
        'Farmer-owned supply collective delivering farm-fresh vegetables, onions, tomatoes, and heritage grains within 24 hours.',
    },
    {
      name: 'Ananya Kulkarni',
      email: 'kisanfresh@vendorcircle.in',
      password: demoPass,
      phone: '+91 99001 66778',
      role: 'supplier',
      businessName: 'KisanFresh Wholesale',
      businessType: 'Food & Packaging Distributor',
      location: 'Peenya Industrial Area, Bengaluru',
      distanceKm: 9,
      isVerified: true,
      rating: 4.6,
      reviewCount: 1,
      completedOrders: 27,
      reliabilityScore: 91,
      priceRange: '₹18 - ₹950',
      specialties: ['Coffee & Beverages', 'Eco Packaging', 'Dairy & Bakery'],
      description:
        'Trusted supplier for Chikmagalur coffee beans, stone-milled flour, and biodegradable kraft packaging.',
    },
    {
      name: 'Karthik Reddy',
      email: 'sahyadri@vendorcircle.in',
      password: demoPass,
      phone: '+91 99001 88990',
      role: 'supplier',
      businessName: 'Sahyadri Organics',
      businessType: 'Organic Farm Supplier',
      location: 'Hassan, Karnataka',
      distanceKm: 35,
      isVerified: false, // Pending admin verification for demo
      rating: 4.4,
      reviewCount: 0,
      completedOrders: 8,
      reliabilityScore: 89,
      priceRange: '₹40 - ₹750',
      specialties: ['Spices & Herbs', 'Organic Produce'],
      description:
        'Single-origin organic spices, turmeric, cardamom, and estate coffee sourced from Sahyadri hills.',
    },
    {
      name: 'VendorCircle Admin',
      email: 'admin@vendorcircle.in',
      password: adminPass,
      phone: '+91 80000 00001',
      role: 'admin',
      businessName: 'VendorCircle Operations',
      businessType: 'Platform Governance',
      location: 'Bengaluru, Karnataka',
      isVerified: true,
      rating: 5.0,
    },
  ]);

  const [buyer1, buyer2, buyer3, buyer4, sup1, sup2, sup3, sup4] = users;

  const products = await Product.insertMany([
    {
      supplierId: sup1._id,
      name: 'Aged Sona Masoori Rice (Grade A)',
      category: 'Grains & Pulses',
      description: '12-month aged aromatic Sona Masoori rice ideal for restaurants and caterers.',
      unit: 'kg',
      price: 48,
      minOrderQuantity: 50,
      stock: 4500,
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup1._id,
      name: 'Cold-Pressed Groundnut Cooking Oil',
      category: 'Cooking Oils',
      description: 'Wood-pressed pure groundnut oil in food-grade 15L tins.',
      unit: 'L',
      price: 175,
      minOrderQuantity: 30,
      stock: 1800,
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup1._id,
      name: 'Chakki Fresh Sharbati Wheat Flour',
      category: 'Grains & Pulses',
      description: 'Stone-ground MP Sharbati wheat flour for soft rotis and artisanal breads.',
      unit: 'kg',
      price: 38,
      minOrderQuantity: 50,
      stock: 3200,
      image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup1._id,
      name: 'Guntur Whole Red Chillies & Spices Pack',
      category: 'Spices & Herbs',
      description: 'Farm-dried whole red chillies, cumin, and coriander seeds.',
      unit: 'kg',
      price: 245,
      minOrderQuantity: 20,
      stock: 900,
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup2._id,
      name: 'Farm-Fresh Hybrid Tomatoes',
      category: 'Fresh Vegetables',
      description: 'Morning-harvested firm red tomatoes sorted in ventilated crates.',
      unit: 'kg',
      price: 28,
      minOrderQuantity: 40,
      stock: 2600,
      image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup2._id,
      name: 'Nashik Red Onions (A-Grade)',
      category: 'Fresh Vegetables',
      description: 'Dry cured medium-large red onions packed in 50 kg mesh bags.',
      unit: 'kg',
      price: 32,
      minOrderQuantity: 50,
      stock: 5000,
      image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup2._id,
      name: 'Hassan Table Potatoes',
      category: 'Fresh Vegetables',
      description: 'Washed, uniform size potatoes ideal for fries, curries, and snacks.',
      unit: 'kg',
      price: 26,
      minOrderQuantity: 50,
      stock: 4200,
      image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup3._id,
      name: 'Chikmagalur Arabica Coffee Beans',
      category: 'Coffee & Beverages',
      description: 'Medium-dark roast single-estate Arabica coffee beans for cafes.',
      unit: 'kg',
      price: 540,
      minOrderQuantity: 15,
      stock: 600,
      image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup3._id,
      name: 'Compostable Kraft Takeaway Boxes (750ml)',
      category: 'Eco Packaging',
      description: 'Leak-proof sugarcane bagasse & kraft meal boxes for food delivery.',
      unit: 'box',
      price: 12,
      minOrderQuantity: 200,
      stock: 15000,
      image: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup3._id,
      name: 'Unbleached Bakery Pastry Flour',
      category: 'Dairy & Bakery',
      description: 'Fine milled low-ash pastry & croissant flour in 25 kg sacks.',
      unit: 'kg',
      price: 52,
      minOrderQuantity: 25,
      stock: 1500,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    },
    {
      supplierId: sup4._id,
      name: 'Organic Lakadong Turmeric Powder',
      category: 'Spices & Herbs',
      description: 'High-curcumin organic turmeric milled in small batches.',
      unit: 'kg',
      price: 310,
      minOrderQuantity: 10,
      stock: 400,
      image: 'https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=800&q=80',
    },
  ]);

  const now = new Date();
  const daysFromNow = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  const groupOrders = await GroupOrder.insertMany([
    {
      creatorId: buyer1._id,
      product: 'Aged Sona Masoori Rice (Grade A)',
      category: 'Grains & Pulses',
      unit: 'kg',
      targetQuantity: 600,
      currentQuantity: 450,
      minContribution: 50,
      targetPrice: 46,
      deadline: daysFromNow(2),
      deliveryLocation: 'Indiranagar & Koramangala Hub, Bengaluru',
      description:
        'Combining monthly bulk rice requirements for South Bengaluru restaurants and grocery stores to unlock mandi-direct pricing.',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
      participants: [
        { userId: buyer1._id, businessName: buyer1.businessName, quantity: 150, joinedAt: daysAgo(2) },
        { userId: buyer2._id, businessName: buyer2.businessName, quantity: 150, joinedAt: daysAgo(1) },
        { userId: buyer4._id, businessName: buyer4.businessName, quantity: 150, joinedAt: daysAgo(1) },
      ],
      status: 'bidding',
      createdAt: daysAgo(3),
    },
    {
      creatorId: buyer2._id,
      product: 'Cold-Pressed Groundnut Cooking Oil',
      category: 'Cooking Oils',
      unit: 'L',
      targetQuantity: 400,
      currentQuantity: 310,
      minContribution: 20,
      targetPrice: 165,
      deadline: daysFromNow(3),
      deliveryLocation: 'Jayanagar Central Warehouse, Bengaluru',
      description:
        'Pure cold-pressed cooking oil group buy in 15L sealed food-grade tins for kitchens and retail.',
      image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
      participants: [
        { userId: buyer2._id, businessName: buyer2.businessName, quantity: 120, joinedAt: daysAgo(2) },
        { userId: buyer1._id, businessName: buyer1.businessName, quantity: 110, joinedAt: daysAgo(1) },
        { userId: buyer3._id, businessName: buyer3.businessName, quantity: 80, joinedAt: daysAgo(1) },
      ],
      status: 'bidding',
      createdAt: daysAgo(2),
    },
    {
      creatorId: buyer3._id,
      product: 'Chikmagalur Arabica Coffee Beans',
      category: 'Coffee & Beverages',
      unit: 'kg',
      targetQuantity: 150,
      currentQuantity: 95,
      minContribution: 15,
      targetPrice: 495,
      deadline: daysFromNow(4),
      deliveryLocation: 'Koramangala 4th Block, Bengaluru',
      description:
        'Freshly roasted single-estate Arabica beans for independent cafes and boutique hotels.',
      image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
      participants: [
        { userId: buyer3._id, businessName: buyer3.businessName, quantity: 50, joinedAt: daysAgo(1) },
        { userId: buyer4._id, businessName: buyer4.businessName, quantity: 45, joinedAt: daysAgo(1) },
      ],
      status: 'open',
      createdAt: daysAgo(1),
    },
    {
      creatorId: buyer1._id,
      product: 'Nashik Red Onions & Tomatoes Combo',
      category: 'Fresh Vegetables',
      unit: 'kg',
      targetQuantity: 800,
      currentQuantity: 540,
      minContribution: 40,
      targetPrice: 26,
      deadline: daysFromNow(1),
      deliveryLocation: 'Indiranagar, Bengaluru',
      description: 'Weekly morning farm-crate delivery of A-grade onions and tomatoes.',
      image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      participants: [
        { userId: buyer1._id, businessName: buyer1.businessName, quantity: 220, joinedAt: daysAgo(2) },
        { userId: buyer2._id, businessName: buyer2.businessName, quantity: 180, joinedAt: daysAgo(1) },
        { userId: buyer4._id, businessName: buyer4.businessName, quantity: 140, joinedAt: daysAgo(1) },
      ],
      status: 'bidding',
      createdAt: daysAgo(2),
    },
    {
      creatorId: buyer3._id,
      product: 'Compostable Kraft Takeaway Boxes (750ml)',
      category: 'Eco Packaging',
      unit: 'box',
      targetQuantity: 5000,
      currentQuantity: 3200,
      minContribution: 250,
      targetPrice: 10,
      deadline: daysFromNow(5),
      deliveryLocation: 'Koramangala & HSR Cluster, Bengaluru',
      description: 'Plastic-free biodegradable takeaway boxes for cafes, cloud kitchens, and bakeries.',
      image: 'https://images.unsplash.com/photo-1607166452427-7e4477079cb9?auto=format&fit=crop&w=800&q=80',
      participants: [
        { userId: buyer3._id, businessName: buyer3.businessName, quantity: 1400, joinedAt: daysAgo(3) },
        { userId: buyer1._id, businessName: buyer1.businessName, quantity: 1800, joinedAt: daysAgo(2) },
      ],
      status: 'open',
      createdAt: daysAgo(3),
    },
    {
      creatorId: buyer4._id,
      product: 'Chakki Fresh Sharbati Wheat Flour',
      category: 'Grains & Pulses',
      unit: 'kg',
      targetQuantity: 500,
      currentQuantity: 500,
      minContribution: 50,
      targetPrice: 36,
      deadline: daysAgo(1),
      deliveryLocation: 'Whitefield, Bengaluru',
      description: 'Bulk wheat flour circle — awarded and currently in fulfillment.',
      image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
      participants: [
        { userId: buyer4._id, businessName: buyer4.businessName, quantity: 250, joinedAt: daysAgo(5) },
        { userId: buyer1._id, businessName: buyer1.businessName, quantity: 150, joinedAt: daysAgo(4) },
        { userId: buyer3._id, businessName: buyer3.businessName, quantity: 100, joinedAt: daysAgo(4) },
      ],
      status: 'awarded',
      createdAt: daysAgo(5),
    },
  ]);

  const [goRice, goOil, goCoffee, goVeg, goPack, goFlour] = groupOrders;

  const bids = await Bid.insertMany([
    // Rice group bids (3 competing bids!)
    {
      groupOrderId: goRice._id,
      supplierId: sup1._id,
      pricePerUnit: 44,
      quantity: 600,
      deliveryDays: 2,
      message: 'Direct mill-lot Grade A aged Sona Masoori with moisture certificate & free unloading.',
      status: 'pending',
    },
    {
      groupOrderId: goRice._id,
      supplierId: sup2._id,
      pricePerUnit: 42,
      quantity: 600,
      deliveryDays: 4,
      message: 'Mandya cooperative harvest lot, competitive bulk price for 4-day scheduled dispatch.',
      status: 'pending',
    },
    {
      groupOrderId: goRice._id,
      supplierId: sup3._id,
      pricePerUnit: 46,
      quantity: 500,
      deliveryDays: 1,
      message: 'Express 24-hour doorstep delivery in 25 kg moisture-proof sacks.',
      status: 'pending',
    },
    // Oil group bids
    {
      groupOrderId: goOil._id,
      supplierId: sup1._id,
      pricePerUnit: 162,
      quantity: 400,
      deliveryDays: 2,
      message: 'Freshly cold-pressed batch packed in sealed 15L tins.',
      status: 'pending',
    },
    {
      groupOrderId: goOil._id,
      supplierId: sup3._id,
      pricePerUnit: 166,
      quantity: 400,
      deliveryDays: 1,
      message: 'Next-morning van delivery across all three drop points.',
      status: 'pending',
    },
    // Veg group bids
    {
      groupOrderId: goVeg._id,
      supplierId: sup2._id,
      pricePerUnit: 25,
      quantity: 800,
      deliveryDays: 1,
      message: 'Morning 6 AM farm-gate delivery in reusable ventilated crates.',
      status: 'pending',
    },
    // Flour group (awarded)
    {
      groupOrderId: goFlour._id,
      supplierId: sup1._id,
      pricePerUnit: 35,
      quantity: 500,
      deliveryDays: 2,
      message: 'Freshly stone-milled Sharbati wheat flour.',
      status: 'accepted',
    },
  ]);

  const acceptedFlourBid = bids[bids.length - 1];
  goFlour.selectedBidId = acceptedFlourBid._id;
  await goFlour.save();

  const orders = await Order.insertMany([
    {
      groupOrderId: goFlour._id,
      bidId: acceptedFlourBid._id,
      supplierId: sup1._id,
      buyerId: buyer4._id,
      items: [
        {
          product: 'Chakki Fresh Sharbati Wheat Flour',
          quantity: 500,
          unit: 'kg',
          pricePerUnit: 35,
        },
      ],
      totalAmount: 17500,
      paymentStatus: 'paid',
      orderStatus: 'Shipped',
      statusHistory: [
        { status: 'Order Created', updatedAt: daysAgo(3), note: 'Bid accepted by GreenBite Boutique Hotel' },
        { status: 'Supplier Confirmed', updatedAt: daysAgo(2), note: 'Confirmed stock allocation at APMC mill' },
        { status: 'Processing', updatedAt: daysAgo(2), note: 'Stone milling & quality check completed' },
        { status: 'Packed', updatedAt: daysAgo(1), note: 'Packed into 20 x 25kg food-grade sacks' },
        { status: 'Shipped', updatedAt: now, note: 'Dispatched via GreenLeaf electric cargo van' },
      ],
      deliveryAddress: 'Whitefield Main Road, Bengaluru',
      estimatedDeliveryDays: 2,
      createdAt: daysAgo(3),
    },
    {
      supplierId: sup2._id,
      buyerId: buyer1._id,
      items: [
        {
          product: 'Farm-Fresh Hybrid Tomatoes',
          quantity: 120,
          unit: 'kg',
          pricePerUnit: 27,
        },
      ],
      totalAmount: 3240,
      paymentStatus: 'paid',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Order Created', updatedAt: daysAgo(6), note: 'Group order fulfilled' },
        { status: 'Supplier Confirmed', updatedAt: daysAgo(6), note: 'Harvest scheduled' },
        { status: 'Processing', updatedAt: daysAgo(5), note: 'Graded and sorted' },
        { status: 'Packed', updatedAt: daysAgo(5), note: 'Loaded in crates' },
        { status: 'Shipped', updatedAt: daysAgo(4), note: 'Out for morning delivery' },
        { status: 'Delivered', updatedAt: daysAgo(4), note: 'Signed by SpiceRoute Bistro kitchen' },
      ],
      deliveryAddress: '100 Feet Road, Indiranagar, Bengaluru',
      estimatedDeliveryDays: 1,
      hasReviewed: true,
      createdAt: daysAgo(6),
    },
    {
      supplierId: sup3._id,
      buyerId: buyer1._id,
      items: [
        {
          product: 'Compostable Kraft Takeaway Boxes (750ml)',
          quantity: 1000,
          unit: 'box',
          pricePerUnit: 11,
        },
      ],
      totalAmount: 11000,
      paymentStatus: 'paid',
      orderStatus: 'Delivered',
      statusHistory: [
        { status: 'Order Created', updatedAt: daysAgo(9), note: 'Order confirmed' },
        { status: 'Delivered', updatedAt: daysAgo(7), note: 'Delivered to Indiranagar branch' },
      ],
      deliveryAddress: '100 Feet Road, Indiranagar, Bengaluru',
      estimatedDeliveryDays: 2,
      hasReviewed: false,
      createdAt: daysAgo(9),
    },
  ]);

  await Review.insertMany([
    {
      orderId: orders[1]._id,
      reviewerId: buyer1._id,
      supplierId: sup2._id,
      rating: 5,
      comment:
        'Super fresh morning harvest! Every crate had zero bruised tomatoes and arrived right at 6:30 AM.',
    },
    {
      orderId: orders[0]._id,
      reviewerId: buyer4._id,
      supplierId: sup1._id,
      rating: 5,
      comment:
        'Consistent grain quality and transparent wholesale pricing. Saved nearly 18% compared to local distributors.',
    },
  ]);

  await Message.insertMany([
    {
      senderId: buyer1._id,
      receiverId: sup1._id,
      groupOrderId: goRice._id,
      message: 'Hi Vikram! Can you share the harvest batch month for the Sona Masoori Rice bid?',
      read: true,
      createdAt: daysAgo(1),
    },
    {
      senderId: sup1._id,
      receiverId: buyer1._id,
      groupOrderId: goRice._id,
      message:
        'Hello Aarav! It is 12-month aged from the December Raichur harvest. Moisture is under 12% and we include free unloading.',
      read: false,
      createdAt: now,
    },
  ]);

  await Notification.insertMany([
    {
      userId: buyer1._id,
      type: 'new_bid',
      title: 'New Bid Received',
      message: 'GreenLeaf Agro Suppliers submitted ₹44/kg for your Aged Sona Masoori Rice Group Purchase.',
      link: `/group-orders/${goRice._id}`,
      isRead: false,
    },
    {
      userId: buyer1._id,
      type: 'group_almost_full',
      title: 'Group Purchase 75% Filled!',
      message: 'Aged Sona Masoori Rice (Grade A) reached 450/600 kg across 3 local businesses.',
      link: `/group-orders/${goRice._id}`,
      isRead: false,
    },
    {
      userId: buyer1._id,
      type: 'new_message',
      title: 'New Message from GreenLeaf Agro Suppliers',
      message: 'It is 12-month aged from the December Raichur harvest...',
      link: '/messages',
      isRead: false,
    },
    {
      userId: sup1._id,
      type: 'bid_accepted',
      title: 'Bid Accepted — Order Created',
      message: 'Your bid for Chakki Fresh Sharbati Wheat Flour (500 kg) was selected by GreenBite Boutique Hotel.',
      link: '/supplier/orders',
      isRead: false,
    },
  ]);

  return {
    usersCount: users.length,
    productsCount: products.length,
    groupOrdersCount: groupOrders.length,
    bidsCount: bids.length,
    ordersCount: orders.length,
  };
};

if (require.main === module) {
  (async () => {
    try {
      const conn = await connectDB();
      if (!conn) {
        console.error('[Seed] Cannot seed without a valid MONGO_URI in server/.env');
        process.exit(1);
      }
      const summary = await seedDatabase();
      console.log('[Seed] VendorCircle demo data seeded successfully:', summary);
      process.exit(0);
    } catch (error) {
      console.error('[Seed] Error:', error);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };

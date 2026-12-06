require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Address = require('./models/Address');
const Order = require('./models/Order');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');
const Review = require('./models/Review');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      Category.deleteMany(),
      Product.deleteMany(),
      Address.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
      Wishlist.deleteMany(),
      Review.deleteMany(),
    ]);

    const adminHash = await bcrypt.hash('Admin@123', 10);
    const customerHash = await bcrypt.hash('Customer@123', 10);

    const [admin, customer] = await User.create([
      {
        name: 'Aarav Sharma (Admin)',
        email: 'admin@shopsphere.demo',
        passwordHash: adminHash,
        role: 'admin',
        phone: '+91 9811000001',
      },
      {
        name: 'Priya Verma',
        email: 'customer@shopsphere.demo',
        passwordHash: customerHash,
        role: 'customer',
        phone: '+91 9811000002',
      },
    ]);

    const categories = await Category.create([
      {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Headphones, keyboards, smartwatches, and everyday tech essentials.',
        image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&auto=format&fit=crop',
      },
      {
        name: 'Apparel',
        slug: 'apparel',
        description: 'Everyday streetwear, cotton tees, hoodies, and tailored essentials.',
        image: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&auto=format&fit=crop',
      },
      {
        name: 'Footwear',
        slug: 'footwear',
        description: 'Running sneakers, daily trainers, and minimalist leather shoes.',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop',
      },
      {
        name: 'Home & Desk',
        slug: 'home-desk',
        description: 'Minimal desk lamps, ceramic mugs, organizers, and workspace upgrades.',
        image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&auto=format&fit=crop',
      },
    ]);

    const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

    const products = await Product.create([
      {
        name: 'AeroPulse Wireless ANC Headphones',
        slug: 'aeropulse-wireless-anc-headphones',
        description: 'Over-ear active noise-cancelling headphones with 40-hour battery life, plush memory foam ear cushions, and USB-C fast charging.',
        price: 4999,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['electronics'],
        stock: 18,
        variants: [{ name: 'Color', options: ['Matte Black', 'Silver Mist', 'Midnight Blue'] }],
        ratingAvg: 4.7,
        ratingCount: 1,
      },
      {
        name: 'KeyForge 75% Mechanical Keyboard',
        slug: 'keyforge-75-mechanical-keyboard',
        description: 'Hot-swappable compact 75% mechanical keyboard with tactile switches, aluminum frame, and warm white backlight for coding and gaming.',
        price: 3699,
        images: [
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1595225476474-87563907a212?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['electronics'],
        stock: 12,
        variants: [{ name: 'Switch', options: ['Tactile Brown', 'Linear Red'] }],
        ratingAvg: 4.8,
        ratingCount: 0,
      },
      {
        name: 'ChronoFit AMOLED Smartwatch',
        slug: 'chronofit-amoled-smartwatch',
        description: 'Crisp 1.43-inch AMOLED display smartwatch with GPS tracking, heart-rate monitoring, 5ATM water resistance, and 10-day battery.',
        price: 5499,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['electronics'],
        stock: 9,
        variants: [{ name: 'Strap', options: ['Obsidian Silicone', 'Olive Nylon'] }],
        ratingAvg: 4.5,
        ratingCount: 0,
      },
      {
        name: 'SoundCube Portable Bluetooth Speaker',
        slug: 'soundcube-portable-bluetooth-speaker',
        description: 'IP67 dustproof and waterproof compact speaker delivering punchy bass and 16 hours of continuous playback.',
        price: 2199,
        images: [
          'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['electronics'],
        stock: 4,
        variants: [{ name: 'Color', options: ['Charcoal', 'Terracotta'] }],
        ratingAvg: 4.4,
        ratingCount: 0,
      },
      {
        name: 'Heavyweight Organic Cotton Hoodie',
        slug: 'heavyweight-organic-cotton-hoodie',
        description: '420 GSM brushed French terry hoodie with relaxed drop-shoulder fit, kangaroo pocket, and double-lined hood.',
        price: 1899,
        images: [
          'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['apparel'],
        stock: 25,
        variants: [
          { name: 'Size', options: ['S', 'M', 'L', 'XL'] },
          { name: 'Color', options: ['Forest Green', 'Heather Grey', 'Jet Black'] },
        ],
        ratingAvg: 4.6,
        ratingCount: 0,
      },
      {
        name: 'Essential Supima Crewneck Tee',
        slug: 'essential-supima-crewneck-tee',
        description: 'Ultra-soft breathable 100% Supima cotton t-shirt pre-shrunk for a consistent tailored fit wash after wash.',
        price: 799,
        images: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['apparel'],
        stock: 40,
        variants: [
          { name: 'Size', options: ['S', 'M', 'L', 'XL'] },
          { name: 'Color', options: ['Pure White', 'Navy', 'Sand'] },
        ],
        ratingAvg: 4.5,
        ratingCount: 0,
      },
      {
        name: 'Classic Selvedge Denim Jacket',
        slug: 'classic-selvedge-denim-jacket',
        description: 'Timeless structured denim trucker jacket crafted from 13oz cotton twill with antique brass buttons and side welt pockets.',
        price: 2799,
        images: [
          'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['apparel'],
        stock: 11,
        variants: [{ name: 'Size', options: ['M', 'L', 'XL'] }],
        ratingAvg: 4.7,
        ratingCount: 0,
      },
      {
        name: 'StrideX Carbon Running Sneakers',
        slug: 'stridex-carbon-running-sneakers',
        description: 'Lightweight breathable mesh running shoes with responsive dual-density foam midsole for daily road runs and gym sessions.',
        price: 3499,
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&auto=format&fit=crop',
          'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['footwear'],
        stock: 15,
        variants: [
          { name: 'Size (UK)', options: ['7', '8', '9', '10'] },
          { name: 'Color', options: ['Crimson Red', 'Cloud White'] },
        ],
        ratingAvg: 4.9,
        ratingCount: 0,
      },
      {
        name: 'UrbanCourt Minimalist Sneakers',
        slug: 'urbancourt-minimalist-sneakers',
        description: 'Clean low-top court sneakers featuring vegan leather upper, cushioned Ortholite insole, and non-slip rubber outsole.',
        price: 2699,
        images: [
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['footwear'],
        stock: 3,
        variants: [{ name: 'Size (UK)', options: ['7', '8', '9', '10'] }],
        ratingAvg: 4.6,
        ratingCount: 0,
      },
      {
        name: 'Nordic Architect LED Desk Lamp',
        slug: 'nordic-architect-led-desk-lamp',
        description: 'Adjustable matte-metal desk lamp with 3 color temperature modes, stepless dimming, and eye-care diffuser.',
        price: 1599,
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['home-desk'],
        stock: 20,
        variants: [{ name: 'Finish', options: ['Matte Black', 'Warm Brass'] }],
        ratingAvg: 4.5,
        ratingCount: 0,
      },
      {
        name: 'Handcrafted Matte Ceramic Mug Set',
        slug: 'handcrafted-matte-ceramic-mug-set',
        description: 'Set of 2 stoneware 350ml coffee mugs with speckled satin glaze. Microwave and dishwasher safe.',
        price: 899,
        images: [
          'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['home-desk'],
        stock: 30,
        variants: [{ name: 'Color', options: ['Oatmeal', 'Slate Blue'] }],
        ratingAvg: 4.8,
        ratingCount: 0,
      },
      {
        name: 'Walnut & Felt Desk Mat Organizer',
        slug: 'walnut-felt-desk-mat-organizer',
        description: 'Large 90x40cm merino wool felt desk pad paired with a solid walnut pen tray to keep your workspace clutter-free.',
        price: 1299,
        images: [
          'https://images.unsplash.com/photo-1593062096033-9a26b09da705?w=900&auto=format&fit=crop',
        ],
        categoryId: catMap['home-desk'],
        stock: 14,
        variants: [{ name: 'Color', options: ['Charcoal Felt', 'Light Grey Felt'] }],
        ratingAvg: 4.6,
        ratingCount: 0,
      },
    ]);

    const address = await Address.create({
      userId: customer._id,
      label: 'Home',
      fullName: 'Priya Verma',
      phone: '+91 9811000002',
      street: '42 Green Park Extension, Sector 14',
      city: 'Gurugram',
      state: 'Haryana',
      postalCode: '122001',
      country: 'India',
      isDefault: true,
    });

    await Review.create({
      userId: customer._id,
      productId: products[0]._id,
      rating: 5,
      comment: 'Super comfortable for long study sessions and the noise cancellation works great!',
    });

    await Order.create({
      userId: customer._id,
      orderNumber: 'ORD-100201',
      addressSnapshot: {
        label: address.label,
        fullName: address.fullName,
        phone: address.phone,
        street: address.street,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      },
      itemsSnapshot: [
        {
          productId: products[0]._id,
          name: products[0].name,
          image: products[0].images[0],
          price: products[0].price,
          quantity: 1,
          selectedVariant: { Color: 'Matte Black' },
        },
      ],
      totals: {
        subtotal: 4999,
        shippingFee: 0,
        tax: 249.95,
        grandTotal: 5248.95,
      },
      paymentMethod: 'MOCK_UPI',
      paymentStatus: 'Paid (Mock)',
      mockTransactionId: 'MOCK-TXN-SEED001',
      orderStatus: 'Shipped',
      statusHistory: [
        { status: 'Placed', note: 'Order placed via MOCK_UPI (Paid (Mock))' },
        { status: 'Confirmed', note: 'Confirmed by store admin' },
        { status: 'Shipped', note: 'Dispatched via express courier' },
      ],
    });

    console.log('Seed completed successfully!');
    console.log('Admin Login   -> admin@shopsphere.demo / Admin@123');
    console.log('Customer Login -> customer@shopsphere.demo / Customer@123');
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();

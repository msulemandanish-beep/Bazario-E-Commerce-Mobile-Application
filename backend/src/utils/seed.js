require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Product = require('../models/Product');

const MONGO_URI = process.env.MONGO_LOCAL_URI || 'mongodb://localhost:27017/bazario';

const SAMPLE_PRODUCTS = [
  {
    title: 'Tactical Combat Gloves',
    description: 'Military-grade tactical gloves with knuckle protection and grip-enhancing palm.',
    price: 49.99,
    comparePrice: 79.99,
    images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'],
    category: 'gear',
    stock: 50,
    rating: 4.7,
    reviewCount: 128,
    tags: ['gloves', 'tactical', 'combat'],
    isFeatured: true,
  },
  {
    title: 'Carbon Fiber Utility Knife',
    description: 'Lightweight carbon fiber handle with stainless steel blade. Built for operators.',
    price: 89.99,
    comparePrice: 129.99,
    images: ['https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400'],
    category: 'tools',
    stock: 25,
    rating: 4.9,
    reviewCount: 64,
    tags: ['knife', 'carbon', 'utility'],
    isFeatured: true,
  },
  {
    title: 'Night Vision Goggles Pro',
    description: 'Gen 3 night vision capability. 4x optical zoom. IPX7 waterproof.',
    price: 599.00,
    comparePrice: 799.00,
    images: ['https://images.unsplash.com/photo-1606787619248-f301830a5a57?w=400'],
    category: 'tech',
    stock: 8,
    rating: 4.8,
    reviewCount: 22,
    tags: ['night vision', 'optics', 'tactical'],
    isFeatured: true,
  },
  {
    title: 'Ballistic Vest Carrier',
    description: 'MOLLE-compatible plate carrier. Fits SAPI/ESAPI plates. Coyote tan.',
    price: 199.99,
    images: ['https://images.unsplash.com/photo-1544928147-79a2dbc1f389?w=400'],
    category: 'gear',
    stock: 15,
    rating: 4.6,
    reviewCount: 47,
    tags: ['vest', 'plate carrier', 'molle'],
    isFeatured: false,
  },
  {
    title: 'Operator Protein Stack',
    description: 'High-performance whey isolate. 30g protein per serving. Zero sugar.',
    price: 59.99,
    comparePrice: 74.99,
    images: ['https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400'],
    category: 'fuel',
    stock: 100,
    rating: 4.5,
    reviewCount: 312,
    tags: ['protein', 'supplement', 'fitness'],
    isFeatured: false,
  },
  {
    title: 'Military Intelligence Manual',
    description: 'Comprehensive field manual on reconnaissance, intelligence gathering, and strategy.',
    price: 29.99,
    images: ['https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=400'],
    category: 'intel',
    stock: 200,
    rating: 4.3,
    reviewCount: 89,
    tags: ['book', 'manual', 'strategy'],
    isFeatured: false,
  },
  {
    title: 'Force-X Fitness Tracker',
    description: 'Military-spec fitness tracker. Heart rate, GPS, VO2 max, sleep tracking.',
    price: 249.99,
    comparePrice: 299.99,
    images: ['https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400'],
    category: 'tech',
    stock: 30,
    rating: 4.4,
    reviewCount: 156,
    tags: ['fitness', 'tracker', 'wearable'],
    isFeatured: true,
  },
  {
    title: 'Survival Ration Pack (72hr)',
    description: '72-hour emergency ration pack. 3600 calories. 5-year shelf life.',
    price: 39.99,
    images: ['https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400'],
    category: 'fuel',
    stock: 500,
    rating: 4.2,
    reviewCount: 203,
    tags: ['survival', 'rations', 'emergency'],
    isFeatured: false,
  },
  {
    title: 'Steel Kettlebell 24kg',
    description: 'Competition-grade steel kettlebell. Powder coat finish. Flat base.',
    price: 79.99,
    images: ['https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400'],
    category: 'combat',
    stock: 40,
    rating: 4.8,
    reviewCount: 97,
    tags: ['kettlebell', 'strength', 'training'],
    isFeatured: false,
  },
  {
    title: 'Encrypted Comms Earpiece',
    description: 'Dual-channel encrypted tactical earpiece. 300m range. Bone conduction.',
    price: 149.99,
    comparePrice: 199.99,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'],
    category: 'tech',
    stock: 20,
    rating: 4.6,
    reviewCount: 41,
    tags: ['comms', 'earpiece', 'tactical'],
    isFeatured: true,
  },
];

const seed = async () => {
  try {
    console.log('🌱 Connecting to database...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([User.deleteMany(), Product.deleteMany()]);

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminPassword = await bcrypt.hash('admin123', 12);
    const admin = await User.create({
      name: 'Commander Admin',
      email: 'admin@bazario.com',
      password: adminPassword,
      role: 'admin',
    });

    // Create test user
    console.log('👤 Creating test user...');
    const userPassword = await bcrypt.hash('user123', 12);
    const testUser = await User.create({
      name: 'Soldier One',
      email: 'user@bazario.com',
      password: userPassword,
      role: 'user',
    });

    // Create products
    console.log('📦 Creating products...');
    const products = await Product.insertMany(SAMPLE_PRODUCTS);

    console.log('');
    console.log('✅ Seed completed successfully!');
    console.log('');
    console.log('─────────────────────────────────────');
    console.log('  BAZARIO SEED DATA');
    console.log('─────────────────────────────────────');
    console.log(`  Admin:    admin@bazario.com / admin123`);
    console.log(`  User:     user@bazario.com  / user123`);
    console.log(`  Products: ${products.length} created`);
    console.log('─────────────────────────────────────');
    console.log('');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();

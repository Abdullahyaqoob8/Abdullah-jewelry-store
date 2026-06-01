const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Load environment variables manually from .env.local if present
const fs = require('fs');
const path = require('path');
const envPath = path.resolve(__dirname, '../.env.local');

let mongoUri = 'mongodb://localhost:27017/jewelleryshop';

if (fs.existsSync(envPath)) {
  const envFile = fs.readFileSync(envPath, 'utf-8');
  const envVars = envFile.split('\n');
  for (const line of envVars) {
    const match = line.match(/^\s*MONGODB_URI\s*=\s*(.*)\s*$/);
    if (match) {
      mongoUri = match[1].trim();
    }
  }
}

console.log('Connecting to MongoDB at:', mongoUri);

// Define inline schemas to avoid ESM/CJS import issues in standalone script
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

const ProductSchema = new mongoose.Schema({
  Iid: { type: Number, required: true, unique: true },
  weight: { type: Number, required: true },
  type: { type: String, required: true },
  category: { type: String, required: true },
  stock: { type: Number, required: true },
  dateAdded: { type: Date, default: Date.now },
  image: { type: String, required: true },
  price: { type: Number, required: true },
  makingCharges: { type: Number, required: true }
});

const CustomerSchema = new mongoose.Schema({
  Cid: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  dateAdded: { type: Date, default: Date.now }
});

const SupplierSchema = new mongoose.Schema({
  Sid: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  dateAdded: { type: Date, default: Date.now }
});

const MetalRateSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true, default: 1 },
  gold: { type: Number, required: true },
  silver: { type: Number, required: true },
  platinum: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now }
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema);
const Customer = mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
const Supplier = mongoose.models.Supplier || mongoose.model('Supplier', SupplierSchema);
const MetalRate = mongoose.models.MetalRate || mongoose.model('MetalRate', MetalRateSchema);

async function seed() {
  try {
    await mongoose.connect(mongoUri);
    console.log('Connected successfully!');

    // Clear existing collections
    await User.deleteMany({});
    await Product.deleteMany({});
    await Customer.deleteMany({});
    await Supplier.deleteMany({});
    await MetalRate.deleteMany({});
    console.log('Cleared existing database entries.');

    // Seed Admin and default User
    const adminPasswordHash = await bcrypt.hash('admin', 10);
    const userPasswordHash = await bcrypt.hash('ABDULLAH', 10);

    await User.create([
      {
        username: 'admin',
        email: 'admin@jewelers.com',
        passwordHash: adminPasswordHash,
        role: 'admin'
      },
      {
        username: 'ABDULLAH',
        email: 'ABDULLAH@gmail.com',
        passwordHash: userPasswordHash,
        role: 'user'
      }
    ]);
    console.log('Seeded User accounts (admin/admin, ABDULLAH/ABDULLAH).');

    // Seed Spot Metal Rates
    await MetalRate.create({
      id: 1,
      gold: 6200,
      silver: 75,
      platinum: 3200,
      lastUpdated: new Date()
    });
    console.log('Seeded spot Metal Rates.');

    // Seed Products (from original SQL itemdetails + mock images)
    // We map custom item names from SQL
    await Product.create([
      {
        Iid: 1,
        weight: 25.5,
        type: 'gold',
        category: 'Gold Customized Necklace',
        stock: 12,
        image: '/images/products/necklace-1.jpg',
        price: 158100, // weight * 6200
        makingCharges: 3500
      },
      {
        Iid: 2,
        weight: 18.2,
        type: 'gold',
        category: 'Indian Bridal Necklace',
        stock: 5,
        image: '/images/products/necklace-2.jpg',
        price: 112840,
        makingCharges: 4000
      },
      {
        Iid: 3,
        weight: 5.4,
        type: 'gold',
        category: 'Classic Gold Ring',
        stock: 25,
        image: '/images/products/ring-1.jpg',
        price: 33480,
        makingCharges: 1200
      },
      {
        Iid: 4,
        weight: 8.8,
        type: 'platinum',
        category: 'Fashion Geometry Pendant',
        stock: 8,
        image: '/images/products/pendant-1.jpg',
        price: 28160,
        makingCharges: 2500
      },
      {
        Iid: 5,
        weight: 14.6,
        type: 'gold',
        category: 'Bridal Peacock Anklet',
        stock: 4,
        image: '/images/products/anklet-1.jpg',
        price: 90520,
        makingCharges: 3000
      },
      {
        Iid: 6,
        weight: 12.5,
        type: 'silver',
        category: 'ShapeWays Girls Chain',
        stock: 50,
        image: '/images/products/chain-1.jpg',
        price: 937,
        makingCharges: 450
      },
      {
        Iid: 7,
        weight: 6.2,
        type: 'gold',
        category: 'Diamond Drop Earrings',
        stock: 15,
        image: '/images/products/earrings-1.jpg',
        price: 38440,
        makingCharges: 1800
      },
      {
        Iid: 8,
        weight: 22.0,
        type: 'gold',
        category: 'Ruby Emerald Bangle',
        stock: 6,
        image: '/images/products/bangle-1.jpg',
        price: 136400,
        makingCharges: 5000
      },
      {
        Iid: 9,
        weight: 10.5,
        type: 'silver',
        category: 'Pearl Bangle for Girls',
        stock: 30,
        image: '/images/products/bangle-2.jpg',
        price: 787,
        makingCharges: 500
      }
    ]);
    console.log('Seeded Products.');

    // Seed default Customers (from SQL customerdetails)
    await Customer.create([
      {
        Cid: '1',
        name: 'ABDULLAH ',
        address: 'Biet boys hostel davangere',
        phone: '2147483647',
        dateAdded: new Date()
      },
      {
        Cid: '100',
        name: 'S. R. ',
        address: 'SRS Davangere',
        phone: '9988776655',
        dateAdded: new Date()
      },
      {
        Cid: '101',
        name: 'Baby Sharma',
        address: 'Baby Davangere',
        phone: '9876543210',
        dateAdded: new Date()
      }
    ]);
    console.log('Seeded Customers.');

    // Seed default Suppliers (from SQL supplierdetails)
    await Supplier.create([
      {
        Sid: 1,
        name: 'Ramesh Mehta',
        address: 'Kempapura, Hebbal, Bangalore',
        phone: '9223456789',
        dateAdded: new Date()
      },
      {
        Sid: 2,
        name: ' Gems',
        address: 'BIET Boys Hostel, Davangere',
        phone: '2323232',
        dateAdded: new Date()
      },
      {
        Sid: 3,
        name: 'Gold Coast Suppliers',
        address: 'MG Road, Bangalore',
        phone: '9988771122',
        dateAdded: new Date()
      }
    ]);
    console.log('Seeded Suppliers.');

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();

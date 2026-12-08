require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const INITIAL_HUBS = [
  {
    name: 'Anand Central Hub',
    city: 'Anand',
    pincode: '388001',
    isOperational: true,
  },
  {
    name: 'Ahmedabad West Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: false,
  },
];

// seedDatabase: Connects to MongoDB, seeds 3 hubs (one inactive), and creates a default agent account.
async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    for (const hubData of INITIAL_HUBS) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true }
      );
    }
    console.log('Seeded 3 hubs (including 1 non-operational hub).');

    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'Delivery Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9999988888',
        role: 'agent',
      });
      console.log('Seeded default agent account (agent@swiftparcel.in / agent123).');
    } else {
      console.log('Agent account already exists.');
    }

    const customerEmail = 'customer@swiftparcel.in';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('customer123', 10);
      await Customer.create({
        name: 'Demo Customer',
        email: customerEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'customer',
      });
      console.log('Seeded default customer account (customer@swiftparcel.in / customer123).');
    } else {
      console.log('Demo customer account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exit(1);
  }
}

seedDatabase();

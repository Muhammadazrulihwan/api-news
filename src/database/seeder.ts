import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import { authAdmin } from './schema';
import { eq } from 'drizzle-orm';
import * as path from 'path';
import * as fs from 'fs';

// Force load .env
const envPath = path.resolve(process.cwd(), '.env');
console.log('Looking for .env at:', envPath);
console.log('.env exists:', fs.existsSync(envPath));

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  console.log('.env file size:', envContent.length, 'bytes');
  console.log('.env first 50 chars:', envContent.substring(0, 50));
}

require('dotenv').config({ path: envPath });

// Validasi environment variables
console.log('\n=== Environment Variables ===');
console.log('DB_HOST:', process.env.DB_HOST || 'NOT SET');
console.log('DB_PORT:', process.env.DB_PORT || 'NOT SET');
console.log('DB_USER:', process.env.DB_USER || 'NOT SET');
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? 'SET' : 'NOT SET');
console.log('DB_NAME:', process.env.DB_NAME || 'NOT SET');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'SET' : 'NOT SET');
console.log('=============================\n');

async function seed() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'khakhibung05',
    database: process.env.DB_NAME || 'apinewss',
    ssl: false,
  };

  console.log('Database config:', {
    ...config,
    password: '***'
  });

  const pool = new Pool(config);
  const db = drizzle(pool);

  try {
    console.log('\nStarting seeder...\n');

    // Cek apakah admin sudah ada
    const existingAdmin = await db
      .select()
      .from(authAdmin)
      .where(eq(authAdmin.username, 'admin'))
      .limit(1);

    if (existingAdmin.length > 0) {
      console.log('Admin already exists!');
      console.log('Existing admin:', {
        id: existingAdmin[0].id,
        username: existingAdmin[0].username,
        created_at: existingAdmin[0].createdAt
      });
      console.log('\nIf you want to recreate admin, delete it first from database.');
      return; // Return early, jangan throw error
    }

    // Hash password
    console.log('Hashing password...');
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    // Insert admin
    console.log('Creating admin account...');
    const [newAdmin] = await db.insert(authAdmin).values({
      username: 'admin',
      password: hashedPassword,
    }).returning();

    console.log('\nDefault admin created successfully!');
    console.log('Credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('\nAdmin ID:', newAdmin.id);

  } catch (error) {
    console.error('\nSeeder error:', error);
    throw error;
  } finally {
    // Pastikan pool hanya di-close sekali
    try {
      await pool.end();
      console.log('\nDatabase connection closed');
    } catch (err) {
      // Ignore error jika pool sudah di-close
      console.log('Pool already closed');
    }
  }
}

// Main execution
seed()
  .then(() => {
    console.log('\nSeeder completed successfully!\n');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\nFatal error:', error);
    process.exit(1);
  });
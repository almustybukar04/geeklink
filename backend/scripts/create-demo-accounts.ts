import { pool } from '../src/config/database';
import { hashPassword } from '../src/utils/auth';

const createDemoAccounts = async () => {
  try {
    console.log('Creating demo accounts...');

    // Hash the password "Demo123!"
    const passwordHash = await hashPassword('Demo123!');

    // Insert admin user
    const adminResult = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (email) DO UPDATE SET password_hash = $2
       RETURNING id`,
      ['admin@geeklink.com', passwordHash, 'Admin', 'User', '+234 800 000 0001', 'admin', true]
    );
    console.log('✅ Admin account created: admin@geeklink.com');

    // Insert customer user
    const customerResult = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (email) DO UPDATE SET password_hash = $2
       RETURNING id`,
      ['customer@geeklink.com', passwordHash, 'John', 'Customer', '+234 800 000 0002', 'customer', true]
    );
    console.log('✅ Customer account created: customer@geeklink.com');

    // Insert professional user
    const professionalResult = await pool.query(
      `INSERT INTO users (email, password_hash, first_name, last_name, phone, user_type, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (email) DO UPDATE SET password_hash = $2
       RETURNING id`,
      ['professional@geeklink.com', passwordHash, 'Jane', 'Professional', '+234 800 000 0003', 'professional', true]
    );
    console.log('✅ Professional account created: professional@geeklink.com');

    // Create professional profile
    await pool.query(
      `INSERT INTO professionals (user_id, business_name, category_id, description, hourly_rate, years_of_experience, is_verified, nin_verified, police_certificate_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (user_id) DO UPDATE SET
         business_name = $2,
         description = $4,
         hourly_rate = $5,
         is_verified = $7,
         nin_verified = $8,
         police_certificate_verified = $9`,
      [
        professionalResult.rows[0].id,
        'Jane Professional Services',
        1, // Home Services
        'Experienced home services professional with over 5 years in the industry. Specializing in plumbing, electrical work, and general repairs.',
        5000,
        5,
        true,
        true,
        true,
      ]
    );
    console.log('✅ Professional profile created');

    console.log('\n🎉 Demo accounts created successfully!');
    console.log('\nLogin credentials (Password: Demo123!):');
    console.log('Admin:        admin@geeklink.com');
    console.log('Customer:     customer@geeklink.com');
    console.log('Professional: professional@geeklink.com');

    process.exit(0);
  } catch (error) {
    console.error('Error creating demo accounts:', error);
    process.exit(1);
  }
};

createDemoAccounts();

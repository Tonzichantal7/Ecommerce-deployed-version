// Startup Configuration Checker
// Run with: npx ts-node startup-check.ts

import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

async function checkConfiguration() {
  console.log('🔍 E-Shop Startup Configuration Check\n');

  let allGood = true;

  // 1. Environment Variables Check
  console.log('=== 1. Environment Variables ===');
  const requiredEnvVars = [
    'PORT',
    'MONGO_URL',
    'JWT_SECRET',
    'JWT_EXPIRES_IN',
    'SMTP_HOST',
    'SMTP_PORT',
    'EMAIL_USER',
    'EMAIL_PASSWORD'
  ];

  requiredEnvVars.forEach(envVar => {
    if (process.env[envVar]) {
      console.log(`✅ ${envVar}: Set`);
    } else {
      console.log(`❌ ${envVar}: Missing`);
      allGood = false;
    }
  });

  // 2. Database Connection Check
  console.log('\n=== 2. Database Connection ===');
  try {
    await mongoose.connect(process.env.MONGO_URL!);
    console.log('✅ MongoDB: Connected successfully');
    await mongoose.disconnect();
  } catch (error: any) {
    console.log('❌ MongoDB: Connection failed -', error.message);
    allGood = false;
  }

  // 3. SMTP Configuration Check
  console.log('\n=== 3. SMTP Configuration ===');
  try {
    const transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    await transporter.verify();
    console.log('✅ SMTP: Configuration valid');
  } catch (error: any) {
    console.log('❌ SMTP: Configuration invalid -', error.message);
    allGood = false;
  }

  // 4. JWT Secret Check
  console.log('\n=== 4. JWT Configuration ===');
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32) {
    console.log('✅ JWT_SECRET: Strong secret configured');
  } else {
    console.log('❌ JWT_SECRET: Weak or missing (should be 32+ characters)');
    allGood = false;
  }

  // 5. Port Availability Check
  console.log('\n=== 5. Port Configuration ===');
  const port = process.env.PORT || 8080;
  console.log(`✅ PORT: ${port} (configured)`);

  // Summary
  console.log('\n=== Configuration Summary ===');
  if (allGood) {
    console.log('🎉 All configurations are valid!');
    console.log('✅ Ready to start the server');
    console.log('\nTo start the server:');
    console.log('  Development: npm run dev');
    console.log('  Production:  npm run build && npm start');
  } else {
    console.log('❌ Some configurations need attention');
    console.log('📝 Please fix the issues above before starting the server');
  }

  console.log('\n=== Quick Setup Guide ===');
  console.log('1. Ensure MongoDB is running on localhost:27017');
  console.log('2. Create Gmail App Password for EMAIL_PASSWORD');
  console.log('3. Update .env file with all required variables');
  console.log('4. Run: npm install');
  console.log('5. Test email: npx ts-node test-email.ts');
  console.log('6. Test auth: node test-auth.js (after starting server)');
}

checkConfiguration().catch(console.error);
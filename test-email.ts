// Email Test Script
// Run with: npx ts-node test-email.ts

import dotenv from 'dotenv';
dotenv.config();

import { sendWelcomeEmail, sendEmail } from './src/services/emailService';

async function testEmailService() {
  console.log('📧 Testing Email Service...\n');

  // Test email configuration
  console.log('Email Configuration:');
  console.log('SMTP_HOST:', process.env.SMTP_HOST);
  console.log('SMTP_PORT:', process.env.SMTP_PORT);
  console.log('EMAIL_USER:', process.env.EMAIL_USER);
  console.log('EMAIL_PASSWORD set:', process.env.EMAIL_PASSWORD ? '✅' : '❌');

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.log('\n❌ Email credentials not configured properly');
    return;
  }

  try {
    // Test 1: Send basic test email
    console.log('\n=== Test 1: Basic Email ===');
    await sendEmail(
      process.env.EMAIL_USER!, // Send to self for testing
      'E-Shop Email Test',
      '<h1>Email Test</h1><p>If you receive this, email service is working!</p>'
    );
    console.log('✅ Basic email sent successfully');

    // Test 2: Send welcome email
    console.log('\n=== Test 2: Welcome Email ===');
    await sendWelcomeEmail(process.env.EMAIL_USER!, 'Test User');
    console.log('✅ Welcome email sent successfully');

    console.log('\n🎉 All email tests passed!');
    console.log('📬 Check your inbox for test emails.');

  } catch (error: any) {
    console.log('\n❌ Email test failed:', error.message);
    
    // Provide troubleshooting tips
    console.log('\n🔧 Troubleshooting Tips:');
    console.log('1. Verify Gmail App Password is correct (16 characters)');
    console.log('2. Ensure 2-Factor Authentication is enabled on Gmail');
    console.log('3. Check if "Less secure app access" is disabled (should be)');
    console.log('4. Verify SMTP settings: smtp.gmail.com:587');
  }
}

testEmailService();
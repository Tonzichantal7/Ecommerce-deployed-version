import nodemailer from 'nodemailer';

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail', // or your email service
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send email function
export const sendEmail = async (to: string, subject: string, html: string): Promise<void> => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email sending failed:', error);
    // Do not throw error to prevent API crash
  }
};

// Specific email functions
export const sendWelcomeEmail = async (email: string, name: string): Promise<void> => {
  const subject = 'Welcome to Our Ecommerce Platform!';
  const html = `
    <h1>Welcome ${name}!</h1>
    <p>Thank you for registering with us. Your account has been created successfully.</p>
    <p>Start shopping now!</p>
  `;
  await sendEmail(email, subject, html);
};

export const sendPasswordResetEmail = async (email: string, resetToken: string): Promise<void> => {
  const subject = 'Password Reset Request';
  const html = `
    <h1>Password Reset</h1>
    <p>You requested a password reset. Use the following token to reset your password:</p>
    <p><strong>${resetToken}</strong></p>
    <p>This token will expire in 1 hour.</p>
  `;
  await sendEmail(email, subject, html);
};

export const sendPasswordChangedEmail = async (email: string): Promise<void> => {
  const subject = 'Password Changed Successfully';
  const html = `
    <h1>Password Changed</h1>
    <p>Your password has been changed successfully.</p>
    <p>If you did not make this change, please contact support immediately.</p>
  `;
  await sendEmail(email, subject, html);
};

export const sendOrderPlacedEmail = async (email: string, orderId: string, totalAmount: number): Promise<void> => {
  const subject = 'Order Placed Successfully';
  const html = `
    <h1>Order Confirmation</h1>
    <p>Your order has been placed successfully.</p>
    <p>Order ID: ${orderId}</p>
    <p>Total Amount: $${totalAmount}</p>
    <p>Thank you for shopping with us!</p>
  `;
  await sendEmail(email, subject, html);
};

export const sendOrderStatusUpdateEmail = async (email: string, orderId: string, status: string): Promise<void> => {
  const subject = `Order Status Update: ${status}`;
  const html = `
    <h1>Order Status Update</h1>
    <p>Your order status has been updated.</p>
    <p>Order ID: ${orderId}</p>
    <p>New Status: ${status}</p>
  `;
  await sendEmail(email, subject, html);
};

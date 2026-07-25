const nodemailer = require('nodemailer');

async function testSmtp() {
  console.log('Testing Gmail SMTP Connection...');

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // TLS via STARTTLS
    auth: {
      user: 'mismatch2026@gmail.com',
      pass: 'uakl oymb dwgq mnwv',
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  try {
    await transporter.verify();
    console.log('✅ SMTP Transporter connection verified successfully!');

    const info = await transporter.sendMail({
      from: '"Investment Platform" <mismatch2026@gmail.com>',
      to: 'mismatch2026@gmail.com',
      subject: 'Test Reset Password Email — Investment Platform',
      text: 'Hello, this is a test email from your Investment Platform SMTP verification.',
      html: '<h2>Investment Platform</h2><p>Your SMTP mail configuration is 100% working!</p>',
    });

    console.log('✅ Test Email Sent Successfully! MessageId:', info.messageId);
    console.log('Accepted:', info.accepted);
  } catch (err) {
    console.error('❌ SMTP Connection Error:', err);
  }
}

testSmtp();

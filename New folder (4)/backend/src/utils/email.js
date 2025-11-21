// Simple email service - in production, use services like SendGrid, AWS SES, etc.
const nodemailer = require('nodemailer')

// For development, you can use Gmail or a service like Mailtrap
// For production, use a proper email service
const createTransporter = () => {
  // Using Gmail as example - configure with your credentials
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
  }
  
  // For development/testing, use Mailtrap or similar
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
    port: process.env.SMTP_PORT || 2525,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  })
}

const sendVerificationCode = async (email, code) => {
  try {
    const transporter = createTransporter()
    
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@scrimx.com',
      to: email,
      subject: 'ScrimX - Email Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #000; color: #fff; padding: 30px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #00d4ff; font-size: 32px;">ScrimX</h1>
          </div>
          <div style="background: #0a0a0a; border: 1px solid #00d4ff; border-radius: 10px; padding: 30px;">
            <h2 style="color: #fff; margin-bottom: 20px;">Email Verification</h2>
            <p style="color: #ccc; line-height: 1.6;">
              Your verification code is:
            </p>
            <div style="background: #000; border: 2px solid #00d4ff; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
              <h1 style="color: #00d4ff; font-size: 36px; letter-spacing: 8px; margin: 0;">${code}</h1>
            </div>
            <p style="color: #999; font-size: 12px; margin-top: 20px;">
              This code will expire in 10 minutes.
            </p>
          </div>
        </div>
      `
    }
    
    await transporter.sendMail(mailOptions)
    return true
  } catch (error) {
    console.error('Email send error:', error)
    return false
  }
}

module.exports = { sendVerificationCode }


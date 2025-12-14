const nodemailer = require('nodemailer');
const Subscriber = require('../models/Subscriber');

// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Send verification email
async function sendVerificationEmail(subscriber) {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify/${subscriber.verificationToken}`;
  
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: subscriber.email,
    subject: 'Verify your subscription to The Nullable Byte',
    html: `
      <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #1a1a1a; color: #e8e8e8;">
        <h1 style="color: #4a9eff; font-size: 28px; margin-bottom: 20px;">Welcome to The Nullable Byte!</h1>
        <p style="font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
          Thank you for subscribing! Please verify your email address to start receiving updates when new articles are published.
        </p>
        <a href="${verificationUrl}" style="display: inline-block; background: #4a9eff; color: #1a1a1a; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: bold;">
          Verify Email
        </a>
        <p style="font-size: 14px; color: #999; margin-top: 30px;">
          If you didn't subscribe to this newsletter, you can safely ignore this email.
        </p>
      </div>
    `
  };
  
  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email send error:', error);
  }
}

// Notify subscribers of new post
async function notifySubscribers(post) {
  try {
    const subscribers = await Subscriber.find({ 
      verified: true, 
      isActive: true 
    });
    
    for (const subscriber of subscribers) {
      const unsubscribeUrl = `${process.env.FRONTEND_URL}/unsubscribe/${subscriber.unsubscribeToken}`;
      const postUrl = `${process.env.FRONTEND_URL}/blog/${post.slug}`;
      
      const mailOptions = {
        from: process.env.SMTP_FROM,
        to: subscriber.email,
        subject: `New Article: ${post.title}`,
        html: `
          <div style="font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; background: #1a1a1a; color: #e8e8e8;">
            <h1 style="color: #4a9eff; font-size: 28px; margin-bottom: 20px;">${post.title}</h1>
            ${post.featuredImage ? `<img src="${process.env.FRONTEND_URL}${post.featuredImage.url}" alt="${post.featuredImage.alt}" style="width: 100%; height: auto; margin-bottom: 20px; border-radius: 4px;">` : ''}
            <p style="font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
              ${post.excerpt || post.content.substring(0, 300) + '...'}
            </p>
            <a href="${postUrl}" style="display: inline-block; background: #4a9eff; color: #1a1a1a; padding: 12px 30px; text-decoration: none; border-radius: 4px; font-weight: bold;">
              Read Full Article
            </a>
            <p style="font-size: 12px; color: #666; margin-top: 40px; padding-top: 20px; border-top: 1px solid #333;">
              You're receiving this because you subscribed to The Nullable Byte.<br>
              <a href="${unsubscribeUrl}" style="color: #4a9eff;">Unsubscribe</a>
            </p>
          </div>
        `
      };
      
      try {
        await transporter.sendMail(mailOptions);
      } catch (error) {
        console.error(`Failed to send to ${subscriber.email}:`, error);
      }
    }
  } catch (error) {
    console.error('Notification error:', error);
  }
}

module.exports = {
  sendVerificationEmail,
  notifySubscribers
};

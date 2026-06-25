
const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const { Resend } = require('resend');
require('@dotenvx/dotenvx').config();
const { getAllowedOrigins } = require('./utils/corsOrigins');

// Validate required environment variables
const requiredEnvVars = ['RESEND_API_KEY', 'FROM_EMAIL', 'TO_EMAIL'];
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Error: Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 3001;
const resend = new Resend(process.env.RESEND_API_KEY);

// CORS
const allowedOrigins = new Set(getAllowedOrigins(process.env.ALLOWED_ORIGINS));
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.has(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  optionsSuccessStatus: 200
}));
app.use(express.json({ limit: '10kb' }));

// Rate limiting: max 5 contact submissions per 15 minutes per IP
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});

// Escape HTML to prevent injection in the outbound email
const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');

// Contact form endpoint
app.post('/api/contact', contactLimiter, async (req, res) => {
  const { name, email, company, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email, and message are required' });
  }

  // Length limits
  if (String(name).length > 100) {
    return res.status(400).json({ success: false, message: 'Name must be 100 characters or fewer' });
  }
  if (String(email).length > 254) {
    return res.status(400).json({ success: false, message: 'Email address is too long' });
  }
  if (company && String(company).length > 200) {
    return res.status(400).json({ success: false, message: 'Company name must be 200 characters or fewer' });
  }
  if (String(message).length > 5000) {
    return res.status(400).json({ success: false, message: 'Message must be 5,000 characters or fewer' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email format' });
  }

  const safeName    = escapeHtml(name);
  const safeEmail   = escapeHtml(email);
  const safeCompany = company ? escapeHtml(company) : 'Not provided';
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

  const { data, error } = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: process.env.TO_EMAIL,
    reply_to: email,
    subject: `New Contact Form Submission from ${safeName}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <div style="border:1px solid #ddd;padding:20px;border-radius:8px;background:#f9f9f9;">
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
        <p><strong>Company:</strong> ${safeCompany}</p>
        <p><strong>Message:</strong></p>
        <div style="background:#fff;padding:15px;border-radius:4px;border-left:4px solid #007bff;">
          ${safeMessage}
        </div>
      </div>
      <p style="margin-top:20px;color:#666;font-size:12px;">
        Sent via the JB RESEARCH Solutions contact form.
      </p>
    `
  });

  if (error) {
    console.error('Resend error:', error);
    return res.status(500).json({ success: false, message: 'Failed to send message. Please try again later.' });
  }

  console.log('Email sent:', data.id);
  res.json({ success: true, message: 'Message sent successfully', messageId: data.id });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Contact form API is running', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');
require('@dotenvx/dotenvx').config();
const { getAllowedOrigins } = require('./utils/corsOrigins');

require('@dotenvx/dotenvx').config();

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
app.use(express.json());

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { name, email, company, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email, and message are required' });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email format' });
  }

  const { data, error } = await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: process.env.TO_EMAIL,
    reply_to: email,
    subject: `New Contact Form Submission from ${name}`,
    html: `
      <h2>New Contact Form Submission</h2>
      <div style="border:1px solid #ddd;padding:20px;border-radius:8px;background:#f9f9f9;">
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
        <p><strong>Company:</strong> ${company || 'Not provided'}</p>
        <p><strong>Message:</strong></p>
        <div style="background:#fff;padding:15px;border-radius:4px;border-left:4px solid #007bff;">
          ${message.replace(/\n/g, '<br>')}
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
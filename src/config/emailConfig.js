// SMTP Configuration for Dovecot/Postfix
// Configure these values with your SMTP server settings

export const SMTP_CONFIG = {
  // SMTP Server Configuration
  host: 'YOUR_SMTP_HOST_HERE',        // e.g., 'localhost' or your domain
  port: 587,                          // Common ports: 587 (STARTTLS), 465 (SSL), 25 (plain)
  secure: false,                      // true for 465, false for other ports
  auth: {
    user: 'YOUR_SMTP_USERNAME_HERE',  // Your SMTP username/email
    pass: 'YOUR_SMTP_PASSWORD_HERE'   // Your SMTP password
  },
  
  // Email Configuration
  fromEmail: 'noreply@jbresearchsolutions.com',  // Sender email address
  toEmail: 'jb@jbresearchsolutions.com',          // Recipient email address
  subject: 'New Contact Form Submission'         // Email subject
};

// Email template parameters mapping
export const EMAIL_TEMPLATE_PARAMS = {
  from_name: 'from_name',      // Sender's name
  from_email: 'from_email',    // Sender's email
  company: 'company',          // Company name
  message: 'message',          // Message content
  to_email: 'to_email'         // Recipient email
};

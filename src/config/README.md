# Email Configuration Setup

This directory contains the configuration for the contact form email functionality using your Dovecot/Postfix SMTP server.

## SMTP Setup with Dovecot/Postfix

The contact form uses your local SMTP server to send emails directly without requiring third-party services.

### Step 1: Set Up Backend Server

1. Navigate to the `backend/` directory
2. Copy the example environment file: `cp .env.example .env`
3. Edit the `.env` file with your SMTP server settings

### Step 2: Configure SMTP Settings

Edit `backend/.env` with your Dovecot/Postfix SMTP configuration:

```bash
# SMTP Server Settings
SMTP_HOST=localhost                    # Your SMTP server hostname
SMTP_PORT=587                          # Common ports: 587 (STARTTLS), 465 (SSL), 25 (plain)
SMTP_SECURE=false                      # true for 465, false for other ports

# SMTP Authentication
SMTP_USER=noreply@jbresearchsolutions.com  # Your SMTP username/email
SMTP_PASS=your_smtp_password_here      # Your SMTP password

# Email Configuration
FROM_EMAIL=noreply@jbresearchsolutions.com # Sender email address
TO_EMAIL=jb@jbresearchsolutions.com    # Recipient email address
EMAIL_SUBJECT=New Contact Form Submission # Email subject

# Server Settings
PORT=3001
```

### Step 3: Start Backend Server

1. Install dependencies: `npm install`
2. Start the server: `npm start` or `node server.js`
3. The server will run on `http://localhost:3001`

### Step 4: Test SMTP Connection

1. Check the server logs for "SMTP Server is ready to take messages"
2. If you see connection errors, verify your SMTP settings
3. Test the health endpoint: `http://localhost:3001/api/health`

### Step 5: Test the Form

1. Start your frontend development server: `npm run dev`
2. Navigate to the contact form
3. Fill out the form and submit
4. Check your email (jb@jbresearchsolutions.com) to verify the message was received

## Email Template Example

The backend automatically formats emails with the following structure:

```
Subject: New Contact Form Submission from [Name]

Hello,

You have received a new message from your website contact form.

Details:
- Name: [Sender Name]
- Email: [Sender Email]
- Company: [Company Name or "Not provided"]
- Message: [Full message content]

Best regards,
JB RESEARCH Solutions
```

## Troubleshooting

### Common Issues

1. **SMTP Connection Errors**
   - Verify your SMTP host, port, and authentication settings
   - Check if your SMTP server requires SSL/TLS (adjust SMTP_SECURE accordingly)
   - Ensure your SMTP credentials are correct

2. **Authentication Failures**
   - Verify SMTP_USER and SMTP_PASS in your .env file
   - Check if your SMTP server requires specific authentication methods
   - Ensure your email account has permission to send emails

3. **Port/Network Issues**
   - Verify the SMTP port is open and accessible
   - Check firewall settings if using a remote SMTP server
   - Try different ports (587 for STARTTLS, 465 for SSL, 25 for plain)

4. **CORS Issues**
   - The backend includes CORS middleware to handle cross-origin requests
   - If issues persist, check your browser console for specific errors

### Testing

To test the email functionality:

1. Start both frontend and backend servers
2. Use the contact form on your website
3. Check the browser console for any JavaScript errors
4. Verify the success toast appears after submission
5. Check the backend server logs for email sending confirmation
6. Check the recipient email for the message

## Security Notes

- Never commit your actual SMTP credentials to version control
- Use environment variables (already configured) to store sensitive information
- Consider using app-specific passwords if your email provider supports them
- Ensure your SMTP server is properly secured and not an open relay

## Production Deployment

For production deployment:

1. **Environment Variables**: Set all SMTP configuration as environment variables on your server
2. **SSL/TLS**: Use secure connections (SMTP_SECURE=true, port 465) in production
3. **Error Handling**: Monitor server logs for any email delivery issues
4. **Rate Limiting**: Consider implementing rate limiting to prevent spam
5. **Backup SMTP**: Consider setting up a backup SMTP service for reliability

## Alternative Email Services

If you prefer not to use your SMTP server, you can replace the backend with:

- **EmailJS** - Third-party email service
- **SendGrid** - Cloud email service
- **Amazon SES** - AWS email service
- **Google Workspace** - Gmail for business

Each alternative would require modifying the `backend/server.js` file to use their respective APIs.

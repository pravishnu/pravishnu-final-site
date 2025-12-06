Pravishnu Final Site — Frontend + Node backend with email forwarding

Contents:
- public/ (frontend files: index.html, style.css, script.js)
- node-backend/ (Express server: server.js, package.json, .env.example)

Quick start (Node + SendGrid):
1. Copy node-backend/.env.example to node-backend/.env and fill values.
2. In terminal: cd node-backend
3. Run: npm install
4. Run: npm start
5. Open: http://localhost:3000 and test the contact form. Submissions saved to node-backend/submissions.json and forwarded by email.

If you prefer Gmail SMTP, set USE_SENDGRID=false and provide GMAIL_USER & GMAIL_PASS (app password recommended).

Security notes: Keep API keys private. Use HTTPS in production and enable validation and rate-limiting.

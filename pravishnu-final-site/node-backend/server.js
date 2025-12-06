const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/', express.static(path.join(__dirname, '../public')));

const SUB_FILE = path.join(__dirname, 'submissions.json');
if (!fs.existsSync(SUB_FILE)) fs.writeFileSync(SUB_FILE, '[]', 'utf8');

function saveSubmission(entry) {
  const raw = fs.readFileSync(SUB_FILE, 'utf8');
  const arr = JSON.parse(raw || '[]');
  arr.push(entry);
  fs.writeFileSync(SUB_FILE, JSON.stringify(arr, null, 2), 'utf8');
}

async function sendEmail(entry) {
  const useSendGrid = (process.env.USE_SENDGRID || 'true').toLowerCase() === 'true';
  if (useSendGrid) {
    const sgMail = require('@sendgrid/mail');
    const apiKey = process.env.SENDGRID_API_KEY;
    const from = process.env.EMAIL_FROM;
    const to = process.env.EMAIL_TO;
    if (!apiKey || !from || !to) throw new Error('SendGrid not configured. Set SENDGRID_API_KEY, EMAIL_FROM, EMAIL_TO.');
    sgMail.setApiKey(apiKey);
    const msg = {
      to: to,
      from: from,
      subject: `New contact form submission: ${entry.topic}`,
      text: `Name: ${entry.name}\nEmail: ${entry.email}\nTopic: ${entry.topic}\nMessage:\n${entry.message}\nTime: ${entry.timestamp}`,
      html: `<p><strong>Name:</strong> ${entry.name}</p><p><strong>Email:</strong> ${entry.email}</p><p><strong>Topic:</strong> ${entry.topic}</p><p><strong>Message:</strong><br/>${entry.message.replace(/\n/g,'<br/>')}</p><p><em>Time: ${entry.timestamp}</em></p>`
    };
    await sgMail.send(msg);
    return;
  } else {
    const nodemailer = require('nodemailer');
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_PASS;
    const to = process.env.EMAIL_TO || process.env.GMAIL_USER;
    const from = process.env.EMAIL_FROM || process.env.GMAIL_USER;
    if (!user || !pass) throw new Error('Gmail SMTP not configured. Set GMAIL_USER and GMAIL_PASS.');
    const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    await transporter.sendMail({
      from,
      to,
      subject: `New contact: ${entry.topic}`,
      text: `Name: ${entry.name}\nEmail: ${entry.email}\nTopic: ${entry.topic}\nMessage:\n${entry.message}`,
      html: `<p><strong>Name:</strong> ${entry.name}</p><p><strong>Email:</strong> ${entry.email}</p><p><strong>Topic:</strong> ${entry.topic}</p><p><strong>Message:</strong><br/>${entry.message.replace(/\n/g,'<br/>')}</p>`
    });
  }
}

app.post('/api/submit', async (req, res) => {
  try {
    const { name, email, topic, message, timestamp } = req.body || {};
    if (!name || !email) return res.status(400).json({ message: 'Name and email required.' });
    const entry = { name, email, topic: topic||'', message: message||'', timestamp: timestamp||new Date().toISOString() };
    saveSubmission(entry);
    try {
      await sendEmail(entry);
    } catch (emailErr) {
      console.error('Email send error:', emailErr.message || emailErr);
      return res.status(500).json({ message: 'Saved submission but failed to send email: ' + (emailErr.message || '') });
    }
    return res.json({ success: true, message: 'Submission received and email sent. Thank you!' });
  } catch (err) {
    console.error('Submit error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

app.get('/api/submissions', (req, res) => {
  try {
    const raw = fs.readFileSync(SUB_FILE, 'utf8');
    res.json(JSON.parse(raw || '[]'));
  } catch (err) { res.status(500).json({ message: 'Could not read submissions.' }); }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

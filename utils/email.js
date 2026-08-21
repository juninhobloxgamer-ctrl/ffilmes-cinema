const nodemailer = require('nodemailer');
const { Resend } = require('resend');

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const EMAIL_HTML = (code) => `
  <div style="font-family: 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; background: #131318; border-radius: 12px; border: 1px solid #232329; overflow: hidden;">
    <div style="background: linear-gradient(135deg, #d61f3c, #a3172d); padding: 28px 24px; text-align: center;">
      <h1 style="margin: 0; color: #fff; font-size: 28px; letter-spacing: 1px;">Ffilmes<span style="color: #e8b84b">.</span>cinema</h1>
    </div>
    <div style="padding: 32px 24px; color: #f2f1ee;">
      <p style="font-size: 15px; margin-bottom: 8px;">Ola! Aqui esta seu codigo de verificacao:</p>
      <div style="background: #0a0a0d; border: 2px solid #e8b84b; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
        <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #e8b84b;">${code}</span>
      </div>
      <p style="font-size: 13px; color: #9a9aa4;">Este codigo expira em <strong>10 minutos</strong>.</p>
      <p style="font-size: 13px; color: #9a9aa4;">Se voce nao solicitou este codigo, ignore este e-mail.</p>
    </div>
    <div style="padding: 16px 24px; border-top: 1px solid #232329; text-align: center;">
      <p style="font-size: 11px; color: #9a9aa4; margin: 0;">&copy; Ffilmes Cinema</p>
    </div>
  </div>
`;

function isSmtpConfigured() {
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  return user.includes('@') && pass.length > 3 && !user.includes('coloque');
}

function isResendConfigured() {
  const key = process.env.RESEND_API_KEY || '';
  return key.startsWith('re_') && key.length > 10;
}

async function sendViaSmtp(to, code) {
  const provider = detectProvider(to);
  const configs = {
    gmail: { host: 'smtp.gmail.com', port: 587 },
    outlook: { host: 'smtp-mail.outlook.com', port: 587 },
    hotmail: { host: 'smtp-mail.outlook.com', port: 587 },
    live: { host: 'smtp-mail.outlook.com', port: 587 },
  };
  const cfg = configs[provider] || configs.gmail;

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"Ffilmes Cinema" <${process.env.SMTP_USER}>`,
    to,
    subject: `${code} — Codigo de verificacao Ffilmes Cinema`,
    html: EMAIL_HTML(code),
  });
}

async function sendViaResend(to, code) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: 'Ffilmes Cinema <onboarding@resend.dev>',
    to,
    subject: `${code} — Codigo de verificacao Ffilmes Cinema`,
    html: EMAIL_HTML(code),
  });
}

function detectProvider(email) {
  const domain = email.split('@')[1]?.toLowerCase() || '';
  if (domain.includes('gmail')) return 'gmail';
  if (domain.includes('hotmail') || domain.includes('live')) return 'hotmail';
  if (domain.includes('outlook')) return 'outlook';
  return 'gmail';
}

async function sendVerificationEmail(to, code) {
  if (isSmtpConfigured()) {
    await sendViaSmtp(to, code);
    return { simulated: false };
  }

  if (isResendConfigured()) {
    try {
      await sendViaResend(to, code);
      return { simulated: false };
    } catch (err) {
      console.log('Resend falhou, usando simulacao:', err.message);
      return { simulated: true, code };
    }
  }

  console.log('');
  console.log('='.repeat(50));
  console.log('  MODO SIMULACAO - Codigo de verificacao');
  console.log('='.repeat(50));
  console.log('  Para:', to);
  console.log('  Codigo:', code);
  console.log('='.repeat(50));
  console.log('');
  return { simulated: true, code };
}

module.exports = { generateCode, sendVerificationEmail, isSmtpConfigured, isResendConfigured, detectProvider };

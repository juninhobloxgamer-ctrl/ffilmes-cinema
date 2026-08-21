const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const { JWT_SECRET, authRequired, adminRequired } = require('../middleware/auth');
const { generateCode, sendVerificationEmail, isResendConfigured } = require('../utils/email');

const router = express.Router();

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutos

function makeToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function setCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cleanupExpiredCodes() {
  db.prepare('DELETE FROM pending_verifications WHERE expires_at < datetime(\'now\')').run();
}

// ---------- REGISTRO (passo 1: envia código por e-mail) ----------
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Preencha nome, e-mail e senha.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({ error: 'Formato de e-mail inválido.' });
  }

  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (exists) return res.status(409).json({ error: 'Este e-mail já está cadastrado.' });

  const code = generateCode();

  db.prepare('DELETE FROM pending_verifications WHERE email = ?').run(normalizedEmail);
  db.prepare(`
    INSERT INTO pending_verifications (name, email, password, code, expires_at)
    VALUES (?,?,?,?, datetime(\'now\', \'+10 minutes\'))
  `).run(String(name).trim(), normalizedEmail, String(password), code);

  try {
    const result = await sendVerificationEmail(normalizedEmail, code);
    if (result.simulated) {
      return res.json({ ok: true, message: 'Código enviado (modo simulação).', code: result.code });
    }
  } catch (err) {
    db.prepare('DELETE FROM pending_verifications WHERE email = ?').run(normalizedEmail);
    console.error('Erro ao enviar e-mail:', err.message);
    return res.status(500).json({ error: 'Não foi possível enviar o código. Tente novamente.' });
  }

  res.json({ ok: true, message: 'Código enviado para o seu e-mail.' });
});

// ---------- VERIFICAR CÓDIGO (passo 2: cria a conta) ----------
router.post('/verify-code', (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Informe o e-mail e o código.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const cleanCode = String(code).trim().replace(/\s/g, '');

  cleanupExpiredCodes();
  const pending = db.prepare('SELECT * FROM pending_verifications WHERE email = ?').get(normalizedEmail);
  if (!pending) return res.status(400).json({ error: 'Código expirado. Solicite um novo.' });

  const storedCode = String(pending.code).trim().replace(/\s/g, '');

  if (storedCode !== cleanCode) {
    return res.status(400).json({ error: 'Código incorreto. Verifique e tente novamente.' });
  }

  const info = db.prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)')
    .run(pending.name, pending.email, pending.password, 'user');

  db.prepare('DELETE FROM pending_verifications WHERE email = ?').run(normalizedEmail);

  const user = { id: info.lastInsertRowid, name: pending.name, email: pending.email, role: 'user' };
  const token = makeToken(user);
  setCookie(res, token);
  res.json({ user, token });
});

// ---------- REENVIAR CÓDIGO ----------
router.post('/resend-code', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Informe o e-mail.' });
  const normalizedEmail = String(email).trim().toLowerCase();

  const pending = db.prepare('SELECT * FROM pending_verifications WHERE email = ?').get(normalizedEmail);
  if (!pending) return res.status(400).json({ error: 'Nenhuma verificação pendente. Faça o cadastro novamente.' });

  const code = generateCode();
  db.prepare('UPDATE pending_verifications SET code = ?, expires_at = datetime(\'now\', \'+10 minutes\') WHERE email = ?')
    .run(code, normalizedEmail);

  try {
    const result = await sendVerificationEmail(normalizedEmail, code);
    if (result.simulated) {
      return res.json({ ok: true, message: 'Novo código enviado (modo simulação).', code: result.code });
    }
  } catch (err) {
    console.error('Erro ao reenviar e-mail:', err.message);
    return res.status(500).json({ error: 'Não foi possível reenviar o código. Tente novamente.' });
  }

  res.json({ ok: true, message: 'Novo código enviado.' });
});

// ---------- LOGIN ----------
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Informe e-mail e senha.' });

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
  if (!row) return res.status(401).json({ error: 'E-mail ou senha inválidos.' });

  const stored = row.password_hash;
  const isBcrypt = stored.startsWith('$2a$') || stored.startsWith('$2b$') || stored.startsWith('$2y$');

  let isValid = false;
  if (isBcrypt) {
    isValid = bcrypt.compareSync(String(password), stored);
  } else {
    isValid = stored === String(password);
  }

  if (!isValid) return res.status(401).json({ error: 'E-mail ou senha inválidos.' });

  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = makeToken(user);
  setCookie(res, token);
  res.json({ user, token });
});

// ---------- LOGOUT ----------
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

// ---------- PERFIL ATUAL ----------
router.get('/me', authRequired, (req, res) => {
  res.json({ user: req.user });
});

// ---------- LISTAR USUÁRIOS (admin) ----------
router.get('/users', authRequired, adminRequired, (req, res) => {
  const users = db.prepare('SELECT id, name, email, password_hash, role, created_at FROM users ORDER BY id DESC').all();
  res.json(users);
});

// ---------- REDEFINIR SENHA DE USUÁRIO (admin) ----------
router.post('/users/:id/reset-password', authRequired, adminRequired, (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' });
  }
  const info = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(String(newPassword), req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Usuário não encontrado.' });
  res.json({ ok: true });
});

module.exports = router;

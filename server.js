require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const db = require('./database'); // garante que o banco/tabelas existam

if (db.prepare('SELECT COUNT(*) as n FROM titles').get().n === 0) {
  console.log('Banco vazio, rodando seed...');
  require('./seed');
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/titles', require('./routes/titles'));

app.get('/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Ffilmes Cinema rodando em http://localhost:${PORT}`);
});

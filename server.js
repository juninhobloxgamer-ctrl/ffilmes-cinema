require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const db = require('./database'); // garante que o banco/tabelas existam

let needsFetch = false;
if (db.prepare('SELECT COUNT(*) as n FROM titles').get().n === 0) {
  console.log('Banco vazio, rodando seed...');
  require('./seed');
  needsFetch = true;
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

  if (needsFetch) {
    console.log('Buscando posters reais na Wikipedia...');
    const { execSync } = require('child_process');
    try {
      execSync('node fetch-posters.js', { cwd: __dirname, stdio: 'inherit', timeout: 300000 });
      console.log('Posters reais baixados com sucesso!');
    } catch (e) {
      console.log('Aviso: nem todos os posters puderam ser baixados. Posters SVG serão usados como fallback.');
    }
  }
});

const express = require('express');
const db = require('../database');
const { authRequired, adminRequired, authOptional } = require('../middleware/auth');

const router = express.Router();

// ---------- LISTAR (publico) ----------
router.get('/', (req, res) => {
  const { type, genre, search } = req.query;
  let sql = 'SELECT * FROM titles WHERE 1=1';
  const params = [];
  if (type) { sql += ' AND type = ?'; params.push(type); }
  if (genre) { sql += ' AND genre LIKE ?'; params.push(`%${genre}%`); }
  if (search) { sql += ' AND title LIKE ?'; params.push(`%${search}%`); }
  sql += ' ORDER BY created_at DESC';
  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

// ---------- GENEROS DISPONIVEIS ----------
router.get('/genres', (req, res) => {
  const rows = db.prepare('SELECT DISTINCT genre FROM titles WHERE genre IS NOT NULL').all();
  res.json(rows.map(r => r.genre));
});

// ---------- DETALHE (publico, mas video_url so aparece se logado) ----------
router.get('/:id', authOptional, (req, res) => {
  const item = db.prepare('SELECT * FROM titles WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Título não encontrado.' });

  if (!req.user) {
    // visitante nao logado nao ve o link de reproducao
    delete item.video_url;
  }

  if (item.type === 'series') {
    item.episodes = db.prepare(
      'SELECT * FROM episodes WHERE title_id = ? ORDER BY season, episode'
    ).all(req.params.id).map(ep => {
      if (!req.user) delete ep.video_url;
      return ep;
    });
  }

  res.json(item);
});

// ---------- CRIAR (admin) ----------
router.post('/', authRequired, adminRequired, (req, res) => {
  const { type, title, synopsis, year, genre, rating, duration, poster_url, banner_url, video_url, featured } = req.body;
  if (!type || !title) return res.status(400).json({ error: 'Tipo e título são obrigatórios.' });

  const info = db.prepare(`
    INSERT INTO titles (type, title, synopsis, year, genre, rating, duration, poster_url, banner_url, video_url, featured)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(type, title, synopsis || '', year || null, genre || '', rating || 0, duration || '', poster_url || '', banner_url || '', video_url || '', featured ? 1 : 0);

  res.status(201).json(db.prepare('SELECT * FROM titles WHERE id = ?').get(info.lastInsertRowid));
});

// ---------- ATUALIZAR (admin) ----------
router.put('/:id', authRequired, adminRequired, (req, res) => {
  const existing = db.prepare('SELECT * FROM titles WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Título não encontrado.' });

  const merged = { ...existing, ...req.body };
  db.prepare(`
    UPDATE titles SET type=?, title=?, synopsis=?, year=?, genre=?, rating=?, duration=?, poster_url=?, banner_url=?, video_url=?, featured=?
    WHERE id=?
  `).run(
    merged.type, merged.title, merged.synopsis, merged.year, merged.genre,
    merged.rating, merged.duration, merged.poster_url, merged.banner_url,
    merged.video_url, merged.featured ? 1 : 0, req.params.id
  );
  res.json(db.prepare('SELECT * FROM titles WHERE id = ?').get(req.params.id));
});

// ---------- EXCLUIR (admin) ----------
router.delete('/:id', authRequired, adminRequired, (req, res) => {
  const info = db.prepare('DELETE FROM titles WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Título não encontrado.' });
  res.json({ ok: true });
});

// ---------- EPISODIOS (admin) ----------
router.post('/:id/episodes', authRequired, adminRequired, (req, res) => {
  const { season, episode, name, video_url } = req.body;
  if (!season || !episode) return res.status(400).json({ error: 'Temporada e episódio são obrigatórios.' });
  const info = db.prepare(`
    INSERT INTO episodes (title_id, season, episode, name, video_url) VALUES (?,?,?,?,?)
  `).run(req.params.id, season, episode, name || '', video_url || '');
  res.status(201).json(db.prepare('SELECT * FROM episodes WHERE id = ?').get(info.lastInsertRowid));
});

router.delete('/episodes/:epId', authRequired, adminRequired, (req, res) => {
  db.prepare('DELETE FROM episodes WHERE id = ?').run(req.params.epId);
  res.json({ ok: true });
});

// ---------- FAVORITOS (usuario logado) ----------
router.post('/:id/favorite', authRequired, (req, res) => {
  db.prepare('INSERT OR IGNORE INTO favorites (user_id, title_id) VALUES (?,?)').run(req.user.id, req.params.id);
  res.json({ ok: true });
});
router.delete('/:id/favorite', authRequired, (req, res) => {
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND title_id = ?').run(req.user.id, req.params.id);
  res.json({ ok: true });
});
router.get('/user/favorites', authRequired, (req, res) => {
  const rows = db.prepare(`
    SELECT t.* FROM favorites f JOIN titles t ON t.id = f.title_id WHERE f.user_id = ?
  `).all(req.user.id);
  res.json(rows);
});

module.exports = router;

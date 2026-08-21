async function renderHeader(activePage) {
  const mount = document.getElementById('header-mount');
  const user = await getCurrentUser();

  mount.innerHTML = `
    <header class="header" id="site-header">
      <a href="/" class="brand" aria-label="Ffilmes Cinema"><img class="brand-icon" src="/img/icon.png" alt="">Ffilmes<span class="dot">.</span>cinema</a>
      <nav class="nav-links">
        <a href="/" class="${activePage === 'home' ? 'active' : ''}">Início</a>
        <a href="/index.html?type=movie" class="${activePage === 'movies' ? 'active' : ''}">Filmes</a>
        <a href="/index.html?type=series" class="${activePage === 'series' ? 'active' : ''}">Séries</a>
        ${user ? `<a href="/favorites.html" class="${activePage === 'favorites' ? 'active' : ''}">Minha lista</a>` : ''}
        ${user && user.role === 'admin' ? `<a href="/admin.html" class="${activePage === 'admin' ? 'active' : ''}">Painel Admin</a>` : ''}
        <form class="nav-search" onsubmit="event.preventDefault(); window.location.href='/index.html?search=' + encodeURIComponent(this.q.value);">
          <span>🔎</span>
          <input name="q" type="text" placeholder="Buscar título...">
        </form>
      </nav>
      <div class="header-actions">
        <a class="dl-link" href="/downloads/ffilmes.apk" title="Baixar o aplicativo">Baixar</a>
        ${user ? `
          <div class="avatar-menu">
            <div class="avatar" id="avatar-btn">${(user.name || '?').charAt(0).toUpperCase()}</div>
            <div class="dropdown" id="avatar-dropdown">
              <div style="padding:8px 12px 4px; font-size:12px; color:var(--text-dim);">${escapeHtml(user.name)}</div>
              <a href="/favorites.html">Minha lista</a>
              ${user.role === 'admin' ? '<a href="/admin.html">Painel Admin</a>' : ''}
              <button id="logout-btn">Sair</button>
            </div>
          </div>
        ` : `
          <a href="/login.html" class="btn btn-ghost">Entrar</a>
          <a href="/register.html" class="btn btn-primary">Criar conta</a>
        `}
      </div>
    </header>
  `;

  window.addEventListener('scroll', () => {
    document.getElementById('site-header').classList.toggle('solid', window.scrollY > 30);
  });

  const avatarBtn = document.getElementById('avatar-btn');
  if (avatarBtn) {
    avatarBtn.addEventListener('click', () => {
      document.getElementById('avatar-dropdown').classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.avatar-menu')) {
        document.getElementById('avatar-dropdown')?.classList.remove('open');
      }
    });
  }
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await API.post('/auth/logout');
      window.location.href = '/';
    });
  }

  return user;
}

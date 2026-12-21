// Show an actionable message if local file opening or module loading prevents startup.
(() => {
  const showFailure = (fileMode) => {
    const main = document.querySelector('#main');
    document.getElementById('cinema-seed')?.remove();
    main.replaceChildren();
    const panel = document.createElement('section');
    panel.className = 'startup-help';
    panel.setAttribute('role', 'alert');
    const title = document.createElement('h1');
    title.textContent = fileMode ? 'Запусти демомагазин через ярлык' : 'Не удалось загрузить магазин';
    const message = document.createElement('p');
    message.textContent = fileMode
      ? 'Открой «Запустить демо.command» в папке проекта. Магазин откроется в браузере с работающими кнопками и 3D. При открытии самого index.html браузер блокирует модули приложения.'
      : 'Обнови страницу. Если сообщение появится снова, перезапусти «Запустить демо.command» в папке проекта.';
    panel.append(title, message);
    if (!fileMode) {
      const retry = document.createElement('button');
      retry.className = 'metal';
      retry.textContent = 'Обновить страницу';
      retry.addEventListener('click', () => location.reload());
      panel.append(retry);
    }
    main.append(panel);
    document.querySelector('.header-actions').inert = true;
    document.querySelector('.search-wrap').inert = true;
  };
  if (location.protocol === 'file:') {
    showFailure(true);
    return;
  }
  import('./studio-app.js?v=variants1').then(() => {
    document.documentElement.dataset.appReady = 'true';
  }).catch(error => {
    console.error('Meridiam Store startup failed:', error);
    showFailure(false);
  });
})();

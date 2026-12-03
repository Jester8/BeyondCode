(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#main-nav');
  if (menuButton && menu) {
    menuButton.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      menu.classList.remove('is-open');
      menuButton.setAttribute('aria-expanded', 'false');
    }));
  }

  const periodButton = document.querySelector('#period-toggle');
  const total = document.querySelector('#activity-total');
  if (periodButton && total) {
    let annual = false;
    periodButton.addEventListener('click', () => {
      annual = !annual;
      periodButton.textContent = annual ? 'This year⌄' : 'This month⌄';
      total.innerHTML = annual ? '$18,642.19 <span>spent this year</span>' : '$2,184.32 <span>spent</span>';
    });
  }

  document.querySelectorAll('.demo-form').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    const status = form.querySelector('.form-status');
    if (status) status.textContent = 'Demo only — connect secure Frontbacked authentication before launch.';
  }));
})();

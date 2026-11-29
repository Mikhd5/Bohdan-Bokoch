(() => {
  const header = document.querySelector('.site-header');
  const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const menuButton = document.getElementById('menuButton');
  const mainNav = document.getElementById('mainNav');
  menuButton?.addEventListener('click', () => {
    const open = mainNav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
  });
  mainNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const direction = document.getElementById('direction');
  document.querySelectorAll('[data-country]').forEach(card => card.addEventListener('click', () => {
    if (direction) direction.value = card.dataset.country;
  }));
  document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
    const service = document.querySelector('[name="service"]');
    if (service) service.value = link.dataset.service;
  }));

  const dateInput = document.getElementById('travelDate');
  if (dateInput) {
    const today = new Date();
    today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    dateInput.min = today.toISOString().slice(0, 10);
  }
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById('bookingForm');
  form?.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const lines = [
      'Вітаю! Хочу залишити заявку для Bohdan Bokoch.', '',
      `Ім’я: ${data.get('name')}`,
      `Телефон: ${data.get('phone')}`,
      `Напрямок: Україна — ${data.get('direction')}`,
      `Тип заявки: ${data.get('service')}`,
      `Місто відправлення: ${data.get('from') || 'Не вказано'}`,
      `Місто прибуття: ${data.get('to') || 'Не вказано'}`,
      `Дата: ${data.get('date') || 'Уточнити'}`,
      `Пасажири: ${data.get('passengers')}`,
      `Додаткова інформація: ${data.get('message') || 'Немає'}`,
      '', 'Прошу уточнити наявність місць та деталі. Дякую!'
    ];
    const message = encodeURIComponent(lines.join('\n'));
    const url = `https://wa.me/380988502210?text=${message}`;
    const result = document.getElementById('formResult');
    if (result) {
      result.hidden = false;
      result.innerHTML = 'Повідомлення підготовлено. Якщо WhatsApp не відкрився автоматично, <a href="' + url + '" target="_blank" rel="noopener">натисніть тут, щоб надіслати заявку ↗</a>.';
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  });
})();

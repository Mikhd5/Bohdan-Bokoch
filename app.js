(() => {
  'use strict';
  document.documentElement.classList.add('has-js');

  const header = document.getElementById('topbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const bookingForm = document.getElementById('bookingForm');
  const directionSelect = document.getElementById('direction');
  const serviceSelect = document.getElementById('service');
  const messageField = bookingForm?.querySelector('[name="message"]');
  const dateInput = document.getElementById('travelDate');
  const formResult = document.getElementById('formResult');

  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
  };

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (!navLinks?.classList.contains('is-open')) return;
    const target = event.target;
    if (target instanceof Node && !navLinks.contains(target) && !menuToggle?.contains(target)) {
      setMenuOpen(false);
    }
  });

  const localDateValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  if (dateInput) dateInput.min = localDateValue(new Date());

  document.querySelectorAll('[data-country]').forEach((card) => {
    card.addEventListener('click', () => {
      if (directionSelect) directionSelect.value = card.dataset.country || '';
    });
  });

  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      if (serviceSelect) serviceSelect.value = link.dataset.service || 'Пасажирська поїздка';
    });
  });

  document.querySelectorAll('[data-schedule]').forEach((link) => {
    link.addEventListener('click', () => {
      if (!messageField) return;
      const schedule = link.dataset.schedule || '';
      messageField.value = [schedule, messageField.value].filter(Boolean).join('\n');
    });
  });

  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  const makeWhatsAppMessage = (data) => {
    const lines = [
      'Вітаю! Хочу залишити заявку для Bohdan Bokoch — Europe Transfer.',
      '',
      `Ім’я: ${data.get('name') || 'Не вказано'}`,
      `Телефон: ${data.get('phone') || 'Не вказано'}`,
      `Місто відправлення: ${data.get('from') || 'Не вказано'}`,
      `Країна призначення: ${data.get('direction') || 'Не вказано'}`,
      `Місто прибуття: ${data.get('to') || 'Не вказано'}`,
      `Тип заявки: ${data.get('service') || 'Пасажирська поїздка'}`,
      `Дата поїздки: ${data.get('date') || 'Уточнити'}`,
      `Кількість пасажирів: ${data.get('passengers') || '1'}`,
      `Додаткова інформація: ${data.get('message') || 'Немає'}`,
      '',
      'Прошу уточнити наявність місць та деталі. Дякую!'
    ];
    return lines.join('\n');
  };

  bookingForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;

    const formData = new FormData(bookingForm);
    const message = encodeURIComponent(makeWhatsAppMessage(formData));
    const whatsappUrl = `https://wa.me/380988502210?text=${message}`;

    if (formResult) {
      formResult.hidden = false;
      formResult.replaceChildren();
      const text = document.createElement('span');
      text.textContent = 'Заявка підготовлена. Якщо WhatsApp не відкрився, скористайтеся посиланням: ';
      const link = document.createElement('a');
      link.href = whatsappUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'відкрити WhatsApp ↗';
      formResult.append(text, link);
    }

    const whatsappWindow = window.open(whatsappUrl, '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;
    else window.location.assign(whatsappUrl);
  });

  // Content remains visible without JavaScript; reveal is only an enhancement.
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealItems = document.querySelectorAll('.section-heading, .country-card, .comfort-media, .comfort-copy, .parcel-copy, .parcel-image-wrap, .schedule-card, .booking-form, .faq-visual, .faq-list');
    revealItems.forEach((item) => item.classList.add('reveal'));
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => observer.observe(item));
    window.addEventListener('load', () => {
      window.setTimeout(() => {
        revealItems.forEach((item) => {
          if (item.getBoundingClientRect().top < window.innerHeight + 30) item.classList.add('is-visible');
        });
      }, 900);
    }, { once: true });
  } else {
    document.querySelectorAll('.reveal').forEach((item) => item.classList.add('is-visible'));
  }
})();

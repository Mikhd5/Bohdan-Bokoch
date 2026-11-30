(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('has-js');

  const header = document.getElementById('topbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const bookingForm = document.getElementById('bookingForm');
  const directionSelect = document.getElementById('direction');
  const serviceSelect = document.getElementById('service');
  const messageField = bookingForm?.querySelector('[name="message"]');
  const dateInput = document.getElementById('travelDate');
  const formResult = document.getElementById('formResult');

  // Keep the fixed header responsive without doing layout work on every scroll event.
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  let headerFrame = 0;
  updateHeader();
  window.addEventListener('scroll', () => {
    if (headerFrame) return;
    headerFrame = window.requestAnimationFrame(() => {
      updateHeader();
      headerFrame = 0;
    });
  }, { passive: true });

  // Accessible mobile/tablet menu.
  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !navLinks) return;
    navLinks.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Закрити меню' : 'Відкрити меню');
  };

  menuToggle?.addEventListener('click', () => {
    setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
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

  // Close the compact menu when returning to the full desktop navigation.
  const desktopQuery = window.matchMedia('(min-width: 901px)');
  desktopQuery.addEventListener?.('change', (event) => {
    if (event.matches) setMenuOpen(false);
  });

  const localDateValue = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  if (dateInput) dateInput.min = localDateValue(new Date());

  // Fill relevant form fields from route, parcel and schedule cards.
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
      if (schedule && !messageField.value.includes(schedule)) {
        messageField.value = [schedule, messageField.value].filter(Boolean).join('\n');
      }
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

      const statusText = document.createElement('span');
      statusText.textContent = 'Заявка підготовлена. Якщо WhatsApp не відкрився, скористайтеся посиланням: ';

      const link = document.createElement('a');
      link.href = whatsappUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'відкрити WhatsApp ↗';

      formResult.append(statusText, link);
    }

    // Open directly in the submit gesture to avoid browser popup blocking.
    const whatsappWindow = window.open(whatsappUrl, '_blank');
    if (whatsappWindow) whatsappWindow.opener = null;
    else window.location.assign(whatsappUrl);
  });

  // Progressive reveal: no long timers, and content remains visible when motion is reduced.
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  const revealItems = document.querySelectorAll(
    '.section-heading, .country-card, .comfort-media, .comfort-copy, ' +
    '.parcel-copy, .parcel-image-wrap, .schedule-card, .booking-form, .faq-visual, .faq-list'
  );

  if ('IntersectionObserver' in window && !prefersReducedMotion && !saveData) {
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        activeObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -8% 0px'
    });

    revealItems.forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${(index % 4) * 55}ms`);
      item.classList.add('reveal');
      observer.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Cinematic, asset-aware page intro. It waits for the page's eager assets, not an arbitrary spinner loop.
  const siteLoader = document.getElementById('siteLoader');
  if (siteLoader) {
    const progressLabel = document.getElementById('loaderPercent');
    const progressFill = document.getElementById('loaderProgressFill');
    const progressTrack = document.getElementById('loaderProgress');
    const statusLabel = document.getElementById('loaderStatus');
    const skipButton = document.getElementById('loaderSkip');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startedAt = performance.now();
    const eagerImages = Array.from(document.images).filter((image) => image.loading !== 'lazy');
    const totalImages = Math.max(1, eagerImages.length);
    let isClosing = false;

    const paintProgress = () => {
      const readyImages = eagerImages.filter((image) => image.complete).length;
      const value = Math.min(96, Math.round((readyImages / totalImages) * 96));
      if (progressLabel) progressLabel.textContent = String(value).padStart(2, '0') + '%';
      if (progressFill) progressFill.style.width = value + '%';
      if (progressTrack) progressTrack.setAttribute('aria-valuenow', String(value));
      if (statusLabel && value >= 72) statusLabel.textContent = 'ФІНАЛЬНІ ПРИГОТУВАННЯ';
    };

    eagerImages.forEach((image) => {
      if (image.complete) return;
      image.addEventListener('load', paintProgress, { once: true });
      image.addEventListener('error', paintProgress, { once: true });
    });
    paintProgress();

    const closeLoader = () => {
      if (isClosing) return;
      isClosing = true;
      if (progressLabel) progressLabel.textContent = '100%';
      if (progressFill) progressFill.style.width = '100%';
      if (progressTrack) progressTrack.setAttribute('aria-valuenow', '100');
      if (statusLabel) statusLabel.textContent = 'ГОТОВО ДО ПОЇЗДКИ';

      const minimumTime = reduceMotion ? 350 : 1450;
      const remaining = Math.max(0, minimumTime - (performance.now() - startedAt));
      window.setTimeout(() => {
        siteLoader.classList.add('is-exiting');
        document.body.classList.remove('loader-active');
        document.body.setAttribute('aria-busy', 'false');
        window.setTimeout(() => siteLoader.remove(), reduceMotion ? 250 : 1050);
      }, remaining + (reduceMotion ? 0 : 160));
    };

    skipButton?.addEventListener('click', closeLoader);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') closeLoader();
    }, { once: true });
    if (document.readyState === 'complete') closeLoader();
    else window.addEventListener('load', closeLoader, { once: true });
    window.setTimeout(closeLoader, 8500);
  }

})();

// Trap House Performance: front-end behaviour
// Nav toggle, header state, reveal-on-scroll, hero video, gallery lightbox,
// and the quote form (builds a WhatsApp or SMS message from the fields).
(() => {
  'use strict';

  const PHONE = '17372418533';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);

  // ---- Footer year -------------------------------------------------------
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---- Header: solid background once the hero top scrolls away -----------
  const header = $('.site-header');
  const hero = $('#home');
  if (header && hero && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:80px;pointer-events:none;';
    hero.prepend(sentinel);
    new IntersectionObserver(([entry]) => {
      header.classList.toggle('is-solid', !entry.isIntersecting);
    }).observe(sentinel);
  }

  // ---- Mobile menu -------------------------------------------------------
  const toggle = $('.nav-toggle');
  const menu = $('#mobile-menu');
  const setMenu = (open) => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const first = $('a', menu);
      if (first) first.focus();
    }
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 960px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
  }

  // ---- Reveal on scroll --------------------------------------------------
  const reveals = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    // Stagger siblings inside the same parent (60ms steps)
    const groups = new Map();
    reveals.forEach((el) => {
      const i = groups.get(el.parentElement) || 0;
      el.style.setProperty('--delay', `${Math.min(i, 6) * 60}ms`);
      groups.set(el.parentElement, i + 1);
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // ---- Hero video: only load/play when motion and data are OK ------------
  const heroVideo = $('[data-hero-video]');
  if (heroVideo && !reduceMotion && !saveData) {
    $$('source[data-src]', heroVideo).forEach((s) => { s.src = s.dataset.src; });
    heroVideo.preload = 'auto';
    heroVideo.load();
    heroVideo.muted = true;
    const tryPlay = () => heroVideo.play().catch(() => {});
    tryPlay();
    // Pause when off-screen to save battery
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) tryPlay(); else heroVideo.pause();
      }).observe(heroVideo);
    }
  }

  // ---- Gallery: hover previews + lightbox --------------------------------
  const items = $$('.work-btn');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const makeVideo = (base, { controls = false, loop = true } = {}) => {
    const v = document.createElement('video');
    v.muted = true;
    v.loop = loop;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    v.preload = 'auto';
    if (controls) v.controls = true;
    ['webm', 'mp4'].forEach((ext) => {
      const s = document.createElement('source');
      s.src = `${base}.${ext}`;
      s.type = `video/${ext}`;
      v.appendChild(s);
    });
    return v;
  };

  if (canHover && !reduceMotion && !saveData) {
    items.filter((b) => b.dataset.type === 'video').forEach((btn) => {
      let preview = null;
      btn.addEventListener('mouseenter', () => {
        if (!preview) {
          preview = makeVideo(btn.dataset.src);
          preview.setAttribute('aria-hidden', 'true');
          preview.poster = $('img', btn).currentSrc || $('img', btn).src;
          btn.insertBefore(preview, btn.firstChild.nextSibling);
        }
        preview.play().catch(() => {});
      });
      btn.addEventListener('mouseleave', () => { if (preview) preview.pause(); });
    });
  }

  const dialog = $('#lightbox');
  if (dialog && items.length && typeof dialog.showModal === 'function') {
    const stage = $('[data-stage]', dialog);
    const caption = $('[data-caption]', dialog);
    const count = $('[data-count]', dialog);
    let index = 0;
    let opener = null;

    const render = () => {
      const btn = items[index];
      stage.textContent = '';
      if (btn.dataset.type === 'video') {
        const v = makeVideo(btn.dataset.src, { controls: true });
        v.poster = $('img', btn).currentSrc || $('img', btn).src;
        v.setAttribute('aria-label', btn.dataset.caption);
        stage.appendChild(v);
        if (!reduceMotion) v.play().catch(() => {});
      } else {
        const img = new Image();
        img.src = btn.dataset.src;
        img.width = Number(btn.dataset.w) || 1080;
        img.height = Number(btn.dataset.h) || 1440;
        img.alt = $('img', btn).alt;
        img.decoding = 'async';
        stage.appendChild(img);
      }
      caption.textContent = btn.dataset.caption || '';
      count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
    };

    const open = (i) => {
      index = i;
      opener = items[i];
      render();
      dialog.showModal();
      $('[data-close]', dialog).focus();
    };
    const step = (d) => { index = (index + d + items.length) % items.length; render(); };
    const close = () => dialog.close();

    items.forEach((btn, i) => btn.addEventListener('click', () => open(i)));
    $('[data-close]', dialog).addEventListener('click', close);
    $('[data-prev]', dialog).addEventListener('click', () => step(-1));
    $('[data-next]', dialog).addEventListener('click', () => step(1));
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      if (e.key === 'Tab') {
        // keep focus inside the dialog
        const f = $$('button, video[controls]', dialog);
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // click on the backdrop area closes
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target.classList.contains('lightbox-inner')) close();
    });
    dialog.addEventListener('close', () => {
      stage.textContent = '';
      if (opener) opener.focus();
    });

    // swipe on touch
    let x0 = null;
    dialog.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  // ---- Quote form -> WhatsApp / SMS --------------------------------------
  const form = $('#quoteForm');
  if (form) {
    const status = $('.form-status', form);
    let channel = 'whatsapp';
    $$('[data-send]', form).forEach((b) => b.addEventListener('click', () => { channel = b.dataset.send; }));

    const setError = (input, msg) => {
      const err = document.getElementById(`${input.id}-err`);
      if (msg) {
        input.setAttribute('aria-invalid', 'true');
        if (err) {
          err.hidden = false;
          input.setAttribute('aria-describedby', err.id);
        }
      } else {
        input.removeAttribute('aria-invalid');
        if (err) err.hidden = true;
      }
    };

    const validate = () => {
      let firstBad = null;
      ['f-name', 'f-model'].forEach((id) => {
        const el = document.getElementById(id);
        const bad = !el.value.trim();
        setError(el, bad);
        if (bad && !firstBad) firstBad = el;
      });
      const email = document.getElementById('f-email');
      const badEmail = email.value.trim() !== '' && !email.checkValidity();
      setError(email, badEmail);
      if (badEmail && !firstBad) firstBad = email;
      return firstBad;
    };

    $$('input', form).forEach((el) => el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validate();
    }));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const firstBad = validate();
      if (firstBad) {
        status.classList.remove('is-ok');
        status.textContent = 'Please fix the highlighted fields.';
        firstBad.focus();
        return;
      }
      const d = new FormData(form);
      const get = (k) => (d.get(k) || '').toString().trim();
      const lines = ['Hi Trap House Performance, I would like a quote.', '', `Name: ${get('name')}`];
      if (get('phone')) lines.push(`Phone: ${get('phone')}`);
      if (get('email')) lines.push(`Email: ${get('email')}`);
      lines.push(`Truck: ${get('model')}`, `Service: ${get('service')}`);
      if (get('message')) lines.push('', `Details: ${get('message')}`);
      const text = encodeURIComponent(lines.join('\n'));

      if (channel === 'sms') {
        window.location.href = `sms:+${PHONE}?&body=${text}`;
        status.textContent = 'Opening your messages app with the quote filled in. Just hit send.';
      } else {
        window.open(`https://wa.me/${PHONE}?text=${text}`, '_blank', 'noopener');
        status.textContent = 'Opening WhatsApp with your quote filled in. Just hit send.';
      }
      status.classList.add('is-ok');
    });
  }
})();

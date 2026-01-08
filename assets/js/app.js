// Trap House Performance - Frontend interactions
(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Dynamic year in footer
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Smooth scroll for links with [data-scroll]
  $$('[data-scroll]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#') && href.length > 1) {
        e.preventDefault();
        const target = $(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Quote form -> mailto
  const form = $('#quoteForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name')||'').toString().trim();
      const email = (data.get('email')||'').toString().trim();
      const phone = (data.get('phone')||'').toString().trim();
      const model = (data.get('model')||'').toString().trim();
      const service = (data.get('service')||'').toString().trim();
      const message = (data.get('message')||'').toString().trim();

      const recipient = 'gustavo.larcoj@gmail.com';
      const subject = 'Trap House Performance - Quote Request';
      const bodyLines = [
        'New Quote Request:',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Truck Model: ${model}`,
        `Requested Service: ${service}`,
        '',
        'Message:',
        message || '(no message provided)'
      ];
      const body = bodyLines.join('\n');

      const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      // Launch default mail client
      window.location.href = mailto;
    });
  }
})();

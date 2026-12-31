document.addEventListener('DOMContentLoaded', () => {
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.site-nav .nav-link');
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (window.bootstrap && navMenu?.classList.contains('show')) {
        window.bootstrap.Collapse.getOrCreateInstance(navMenu).hide();
      }
    });
  });

  const sections = document.querySelectorAll('main section[id]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((section) => observer.observe(section));
  }

  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  if (!form || !status) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    form.classList.add('was-validated');
    if (!form.checkValidity()) {
      form.querySelector(':invalid')?.focus();
      status.textContent = 'Please check the highlighted fields.';
      return;
    }

    const values = new FormData(form);
    const subject = encodeURIComponent(values.get('subject').trim());
    const body = encodeURIComponent(
      `Name: ${values.get('name').trim()}\nEmail: ${values.get('email').trim()}\n\n${values.get('message').trim()}`
    );
    status.textContent = 'Opening your email app to send this message…';
    window.location.href = `mailto:birusrivastava168@gmail.com?subject=${subject}&body=${body}`;
  });
});

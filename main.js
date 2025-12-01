// main.js

// -------- CONFIG - REPLACE THESE WITH YOUR REAL VALUES --------
const EMAILJS_PUBLIC_KEY = 'fLkB5AYF8lxZvssms';
const EMAILJS_SERVICE_ID = 'service_pa252zb';
const EMAILJS_TEMPLATE_ID = 'template_x9fkfdj';
// -------------------------------------------------------------

(function () {
  // --- EmailJS init ---
  if (typeof emailjs === 'undefined') {
    console.error('EmailJS SDK not loaded. Make sure the script tag is present.');
    // don't return — we still want other features to work
  } else {
    try { emailjs.init(EMAILJS_PUBLIC_KEY); } catch (err) { console.error('EmailJS init error', err); }
  }

  // --- Smooth scrolling for anchors ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      // allow immediate close of drawer (if any) and then perform smooth scroll
      const href = this.getAttribute('href');
      const targetEl = document.querySelector(href);
      if (targetEl) {
        e.preventDefault();
        // close drawer if open (safe to call even if functions not defined)
        try { closeDrawerSafe(); } catch (err) {}
        targetEl.scrollIntoView({ behavior: 'smooth' });
        // update URL hash without jumping
        history.replaceState(null, '', href);
      }
    });
  });

  // --- Form validation & EmailJS send ---
  const form = document.getElementById('contact-form');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');
  const messageError = document.getElementById('message-error');
  const successMessage = document.getElementById('success-message');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showError(input, errorElement, message) {
    if (!input || !errorElement) return;
    input.classList.add('invalid');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
    errorElement.setAttribute('aria-live', 'assertive');
  }
  function clearError(input, errorElement) {
    if (!input || !errorElement) return;
    input.classList.remove('invalid');
    errorElement.textContent = '';
    errorElement.style.display = 'none';
    errorElement.removeAttribute('aria-live');
  }
  function clearAllMessages() {
    clearError(nameInput, nameError);
    clearError(emailInput, emailError);
    clearError(messageInput, messageError);
    if (successMessage) { successMessage.style.display = 'none'; successMessage.textContent = ''; }
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearAllMessages();

      let isValid = true;
      if (!nameInput || nameInput.value.trim() === '') { showError(nameInput, nameError, 'Name is required.'); isValid = false; }
      const emailValue = emailInput ? emailInput.value.trim() : '';
      if (!emailInput || emailValue === '') { showError(emailInput, emailError, 'Email is required.'); isValid = false; }
      else if (!emailRegex.test(emailValue)) { showError(emailInput, emailError, 'Please enter a valid email address.'); isValid = false; }
      if (!messageInput || messageInput.value.trim() === '') { showError(messageInput, messageError, 'Message is required.'); isValid = false; }

      if (!isValid) return;

      const submitButton = form.querySelector('button[type="submit"]');
      if (submitButton) { submitButton.textContent = 'Sending...'; submitButton.disabled = true; }

      if (typeof emailjs !== 'undefined') {
        emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
          .then(() => {
            if (submitButton) { submitButton.textContent = 'Send Message'; submitButton.disabled = false; }
            if (successMessage) { successMessage.textContent = 'Thank you! Your message has been sent.'; successMessage.style.display = 'block'; }
            form.reset();
            setTimeout(clearAllMessages, 5000);
          }, (error) => {
            if (submitButton) { submitButton.textContent = 'Send Message'; submitButton.disabled = false; }
            console.error('EMAILJS FAILED:', error);
            showError(messageInput, messageError, 'Oops! Something went wrong. Please try again later.');
          });
      } else {
        // fallback: simulate success (remove in production)
        if (submitButton) { submitButton.textContent = 'Send Message'; submitButton.disabled = false; }
        if (successMessage) { successMessage.textContent = 'Email service not loaded — demo success.'; successMessage.style.display = 'block'; }
        form.reset();
        setTimeout(clearAllMessages, 5000);
      }
    });
  }

  /* ---------- Drawer (slide-in) menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const drawerOverlay = document.getElementById('drawer-overlay');
  const drawerCloseBtn = document.getElementById('drawer-close');

  // safe-close wrapper used by smooth scroll handler
  function closeDrawerSafe() {
    if (typeof closeDrawer === 'function') closeDrawer();
  }

  if (hamburger && mobileNav && drawerOverlay) {
    // Open drawer
    function openDrawer() {
      hamburger.classList.add('is-open');
      hamburger.setAttribute('aria-expanded', 'true');
      mobileNav.classList.add('open');
      mobileNav.setAttribute('aria-hidden', 'false');
      drawerOverlay.classList.add('open');
      drawerOverlay.setAttribute('aria-hidden', 'false');
      // prevent background from scrolling
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }

    // Close drawer
    function closeDrawer() {
      hamburger.classList.remove('is-open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
      drawerOverlay.classList.remove('open');
      drawerOverlay.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }

    // attach to global for safe-close reference used earlier
    window.closeDrawer = closeDrawer;

    function toggleDrawer(e) {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      if (mobileNav.classList.contains('open')) closeDrawer();
      else openDrawer();
    }

    hamburger.addEventListener('click', toggleDrawer);
    drawerOverlay.addEventListener('click', closeDrawer);
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
        closeDrawer();
        hamburger.focus();
      }
    });

    // close when clicking a drawer link
    mobileNav.querySelectorAll('a[data-navlink]').forEach(link => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });

    // close when resized to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 768 && mobileNav.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  /* ---------- Optional: Active tab (ScrollSpy) ---------- */
  (function setupActiveTabs() {
    const navLinks = Array.from(document.querySelectorAll('a[data-navlink]'));
    if (!navLinks.length) return;

    const linkToSection = new Map();
    navLinks.forEach(link => {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        const sec = document.querySelector(href);
        if (sec) linkToSection.set(link, sec);
      }
    });

    function clearActive() {
      navLinks.forEach(a => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
    }
    function setActive(link) {
      if (!link) return;
      clearActive();
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        setActive(link);
      });
    });

    const sections = Array.from(new Set(Array.from(linkToSection.values())));
    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length === 0) return;
        visible.sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topEntry = visible[0];
        for (const [link, sec] of linkToSection.entries()) {
          if (sec === topEntry.target) { setActive(link); break; }
        }
      }, { root: null, rootMargin: '0px 0px -40% 0px', threshold: 0 });
      sections.forEach(s => observer.observe(s));
    } else {
      window.addEventListener('scroll', () => {
        let closest = null; let dist = Infinity;
        for (const [link, sec] of linkToSection.entries()) {
          const r = sec.getBoundingClientRect();
          const d = Math.abs(r.top);
          if (d < dist) { dist = d; closest = link; }
        }
        if (closest) setActive(closest);
      }, { passive: true });
    }

    window.addEventListener('load', () => {
      const hash = window.location.hash;
      if (hash) {
        const l = navLinks.find(a => a.getAttribute('href') === hash);
        if (l) { setActive(l); return; }
      }
      setActive(navLinks[0]);
    });
  })();

})(); // end IIFE

/* ============================================================
   Noah's Peace & Love Home – Main JavaScript
   ============================================================ */

// ── DOM Refs ──────────────────────────────────────────────────
const navbar      = document.getElementById('navbar');
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobileMenu');
const scrollTop   = document.getElementById('scrollTop');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

// ── Navbar: scroll state ──────────────────────────────────────
function handleNavbarScroll() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // run on load


// ── Active nav link on scroll ─────────────────────────────────
const sections  = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

function highlightActiveSection() {
  const scrollMid = window.scrollY + window.innerHeight / 2;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const bottom = top + section.offsetHeight;
    if (scrollMid >= top && scrollMid < bottom) {
      const id = section.getAttribute('id');
      navAnchors.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
      });
    }
  });
}

window.addEventListener('scroll', highlightActiveSection, { passive: true });


// ── Hamburger / Mobile Menu ───────────────────────────────────
hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close mobile menu on link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});


// ── Scroll to Top ─────────────────────────────────────────────
window.addEventListener('scroll', () => {
  scrollTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

scrollTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});


// ── Smooth scroll for anchor links ───────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = navbar.offsetHeight;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


// ── Scroll-reveal (Intersection Observer) ────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


// ── Counter animation (hero stats) ───────────────────────────
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const suffix = el.dataset.suffix || '';
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;

  const tick = () => {
    current += step;
    if (current >= target) {
      el.textContent = target + suffix;
    } else {
      el.textContent = Math.floor(current) + suffix;
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

const counters = document.querySelectorAll('[data-target]');
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

counters.forEach(counter => counterObserver.observe(counter));


// ── Contact Form Validation ───────────────────────────────────

/**
 * Validates a single field and returns an error message (or empty string).
 * @param {HTMLInputElement|HTMLTextAreaElement} field
 * @returns {string} error message
 */
function validateField(field) {
  const val = field.value.trim();
  const name = field.name;

  if (field.required && !val) return 'This field is required.';

  if (name === 'email' && val) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(val)) return 'Please enter a valid email address.';
  }

  if (name === 'phone' && val) {
    const phoneRe = /^[\d\s\-\+\(\)]{7,20}$/;
    if (!phoneRe.test(val)) return 'Please enter a valid phone number.';
  }

  if (name === 'message' && val && val.length < 10) {
    return 'Message must be at least 10 characters.';
  }

  return '';
}

/**
 * Show or clear an error for a form field.
 * @param {HTMLElement} field
 * @param {string} message
 */
function setFieldError(field, message) {
  const errorEl = field.closest('.form-group').querySelector('.field-error');
  if (errorEl) errorEl.textContent = message;
  field.classList.toggle('error', !!message);
}

// Live validation on blur
if (contactForm) {
  contactForm.querySelectorAll('input, textarea, select').forEach(field => {
    field.addEventListener('blur', () => {
      setFieldError(field, validateField(field));
    });
    field.addEventListener('input', () => {
      if (field.classList.contains('error')) {
        setFieldError(field, validateField(field));
      }
    });
  });

  contactForm.addEventListener('submit', e => {
    e.preventDefault();
    let isValid = true;

    contactForm.querySelectorAll('input, textarea, select').forEach(field => {
      const err = validateField(field);
      setFieldError(field, err);
      if (err) isValid = false;
    });

    if (isValid) {
      // Simulate form submission (replace with actual backend/API call)
      const btn = contactForm.querySelector('.btn-submit');
      btn.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(() => {
        formSuccess.classList.add('show');
        contactForm.reset();
        btn.textContent = 'Send Message';
        btn.disabled = false;
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 1200);
    }
  });
}


// ── Service card keyboard accessibility ──────────────────────
document.querySelectorAll('.service-card').forEach(card => {
  card.setAttribute('tabindex', '0');
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const link = card.querySelector('.service-link');
      if (link) link.click();
    }
  });
});

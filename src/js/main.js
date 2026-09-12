// Vicboss Bank homepage interactions.
// Sign-in is OPTIONAL: the homepage and basic info are public.
// Dashboard / transfer / withdraw work in guest demo mode and prompt to save.
{
  // Optional auth state: update header link when a demo user is signed in.
  try {
    const access = localStorage.getItem('vicboss-access') === 'granted' || sessionStorage.getItem('vicboss-access') === 'granted';
    const email = (localStorage.getItem('vicboss-current-user') || '').trim();
    const signInLink = document.querySelector('.header-actions .text-link[href*="sign-in"]');
    if (access && email && signInLink) {
      signInLink.textContent = 'Dashboard';
      signInLink.setAttribute('href', './dashboard.html');
      signInLink.setAttribute('title', `Signed in as ${email} (demo)`);
    }
  } catch (err) { /* public browsing stays available */ }
  // BACKEND IN CONTROL: pull backend-driven config (contacts/features) when reachable.
  try {
    if (window.VicbossBackend) {
      window.VicbossBackend.getConfig().then(function (cfg) {
        if (cfg && cfg.contacts) {
          document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
            a.setAttribute('href', cfg.contacts.phoneHref || 'tel:+2347079057773');
          });
        }
      }).catch(function () { /* offline demo mode keeps static contacts */ });
    }
  } catch (err) {}
  const menuToggle = document.querySelector('.menu-toggle');
  const primaryNavigation = document.querySelector('.primary-nav');
  const menuLinks = document.querySelectorAll('.primary-nav a');

  // Keep the mobile navigation state and focus behavior in one place.
  const setMenuState = (isOpen, shouldRestoreFocus = false) => {
    if (!primaryNavigation || !menuToggle) return;
    primaryNavigation.classList.toggle('is-open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    menuToggle.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'menu'}" aria-hidden="true"></i>`;
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
    if (shouldRestoreFocus) menuToggle.focus();
  };

  if (menuToggle && primaryNavigation) {
    menuToggle.addEventListener('click', () => {
      setMenuState(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    menuLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false, true);
      }
    });
  }

  // Add pointer tilt and keyboard activation to each card preview.
  document.querySelectorAll('.bank-card').forEach((card) => {
    const resetCard = () => {
      card.style.transform = '';
      card.classList.remove('is-active');
      card.setAttribute('aria-pressed', 'false');
    };

    card.addEventListener('pointermove', (event) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const bounds = card.getBoundingClientRect();
      const rotateX = ((event.clientY - bounds.top) / bounds.height - 0.5) * -9;
      const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 11;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
    });

    card.addEventListener('pointerleave', resetCard);
    card.addEventListener('click', () => {
      const isActive = card.classList.toggle('is-active');
      card.setAttribute('aria-pressed', String(isActive));
    });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        card.click();
      }
    });
  });

  // These forms provide frontend-only confirmation feedback.
  const careerForm = document.querySelector('#career-form');
  if (careerForm) {
    careerForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = document.querySelector('#career-status');
      if (status) status.textContent = 'Thanks for your interest. Our team will be in touch soon.';
      event.currentTarget.reset();
    });
  }

  // Build a user-reviewed WhatsApp complaint message from non-sensitive fields.
  const complaintForm = document.querySelector('#complaint-form');
  if (complaintForm) {
    complaintForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const message = [
        'Vicboss Bank customer complaint',
        `Name: ${formData.get('name')}`,
        `Email: ${formData.get('email')}`,
        `Complaint: ${formData.get('message')}`
      ].join('\n');
      const whatsappUrl = `https://wa.me/2347079057773?text=${encodeURIComponent(message)}`;
      const whatsappWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      const status = document.querySelector('#complaint-status');
      if (!status) return;
      if (whatsappWindow) {
        status.textContent = 'Your complaint is ready to send in WhatsApp.';
      } else {
        status.textContent = 'Popup blocked. ';
        const fallbackLink = document.createElement('a');
        fallbackLink.href = whatsappUrl;
        fallbackLink.target = '_blank';
        fallbackLink.rel = 'noopener noreferrer';
        fallbackLink.textContent = 'Open WhatsApp';
        status.append(fallbackLink, ' to send your complaint.');
      }
    });
  }

  // Scroll reveal via IntersectionObserver.
  try {
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
    }
  } catch (err) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('visible'));
  }

  // Active nav highlight for in-page anchors.
  try {
    const navLinks = Array.from(document.querySelectorAll('.primary-nav a[href^="#"]'));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              navLinks.forEach((link) =>
                link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`)
              );
            }
          });
        },
        { rootMargin: '-40% 0px -55% 0px' }
      );
      sections.forEach((section) => navObserver.observe(section));
    }
  } catch (err) {
    // Non-critical: nav highlight stays inactive.
  }

  // Footer year auto.
  const yearEl = document.querySelector('#footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Newsletter frontend-only submit.
  const newsletterForm = document.querySelector('#newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const status = document.querySelector('#newsletter-status');
      if (status) status.textContent = 'Thanks for subscribing. Watch your inbox for Vicboss updates.';
      event.currentTarget.reset();
    });
  }

  // Three.js hero scene: rotating torus + particles, with graceful fallback.
  const initHero3D = () => {
    const canvas = document.querySelector('#hero-3d');
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try {
      if (!window.THREE || !window.THREE.Scene) return;
      const renderer = new window.THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new window.THREE.Scene();
      const camera = new window.THREE.PerspectiveCamera(50, 1, 0.1, 100);
      camera.position.z = 6;

      const torusGeo = new window.THREE.TorusGeometry(1.5, 0.45, 24, 80);
      const torusMat = new window.THREE.MeshStandardMaterial({
        color: 0xe0b52f,
        metalness: 0.75,
        roughness: 0.28
      });
      const coin = new window.THREE.Mesh(torusGeo, torusMat);
      scene.add(coin);

      const particlesGeo = new window.THREE.BufferGeometry();
      const count = 260;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count * 3; i += 1) {
        positions[i] = (Math.random() - 0.5) * 10;
      }
      particlesGeo.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
      const particlesMat = new window.THREE.PointsMaterial({ color: 0xfffdf8, size: 0.035, transparent: true, opacity: 0.75 });
      const particles = new window.THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      scene.add(new window.THREE.AmbientLight(0xffffff, 0.9));
      const keyLight = new window.THREE.DirectionalLight(0xffffff, 1.4);
      keyLight.position.set(3, 4, 5);
      scene.add(keyLight);

      const resize = () => {
        const bounds = canvas.parentElement.getBoundingClientRect();
        const w = Math.max(1, Math.floor(bounds.width));
        const h = Math.max(1, Math.floor(bounds.height));
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener('resize', resize);

      let raf = 0;
      const tick = () => {
        coin.rotation.x += 0.004;
        coin.rotation.y += 0.008;
        particles.rotation.y += 0.0012;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      };
      tick();

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) cancelAnimationFrame(raf);
        else tick();
      });
    } catch (err) {
      // Fallback gradient (CSS .hero-fallback) remains visible; no action needed.
    }
  };

  if (document.readyState === 'complete') {
    initHero3D();
  } else {
    window.addEventListener('load', initHero3D, { once: true });
  }

  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

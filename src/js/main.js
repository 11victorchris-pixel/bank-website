// The frontend demo gate keeps the homepage behind the contact form.
if (sessionStorage.getItem('vicboss-access') !== 'granted') {
  window.location.replace('./sign-in.html');
} else {
// Render the homepage only after the demo access check succeeds.
const app = document.querySelector('#app');

app.innerHTML = `
  <a class="skip-link" href="#top">Skip to main content</a>
  <header class="site-header">
    <a class="brand" href="#top" aria-label="Vicboss Bank home">
      <img class="brand-logo" src="./public/logo.svg" alt="" aria-hidden="true" />
      <span>Vicboss Bank</span>
    </a>
    <nav class="primary-nav" aria-label="Primary navigation" id="primary-navigation">
      <a href="#banking">Banking</a>
      <a href="#cards">Cards</a>
      <a href="#story">Our approach</a>
      <a href="#complaints">Help centre</a>
    </nav>
    <div class="header-actions">
      <a class="text-link" href="./sign-in.html">Sign in</a>
      <a class="button button-primary" href="#banking">Open an account</a>
      <button class="menu-toggle" type="button" aria-controls="primary-navigation" aria-expanded="false" aria-label="Open menu">
        <i data-lucide="menu" aria-hidden="true"></i>
      </button>
    </div>
  </header>

  <main id="top">
    <section class="hero" aria-labelledby="hero-title">
      <div class="section-inner hero-grid">
        <div class="hero-content">
          <p class="eyebrow">Banking, made personal</p>
          <h1 id="hero-title">Make room for what matters.</h1>
          <p class="hero-copy">A better way to bank, built around real life. Simple tools, thoughtful guidance, and a team that is in your corner.</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#banking">Explore banking <i data-lucide="arrow-up-right" aria-hidden="true"></i></a>
            <a class="button button-outline" href="#story">Why Vicboss</a>
          </div>
          <div class="hero-facts" aria-label="Account highlights">
            <div class="hero-fact"><strong>$0</strong><span>monthly fee checking</span></div>
            <div class="hero-fact"><strong>24 / 7</strong><span>account monitoring</span></div>
            <div class="hero-fact"><strong>4.8 / 5</strong><span>member rating</span></div>
          </div>
        </div>
        <div class="hero-visual">
          <img class="hero-photo" src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1100&q=85" alt="Two people reviewing plans together at a table" />
          <div class="hero-note"><strong>4.8 / 5</strong><span>Rated by the people who bank with us</span></div>
        </div>
      </div>
    </section>

    <section class="trust-strip" aria-label="Bank highlights">
      <div class="section-inner trust-grid">
        <div class="trust-item"><span class="trust-icon"><i data-lucide="shield-check" aria-hidden="true"></i></span><span><strong>Here for the long run</strong><span>FDIC insured to the legal limit</span></span></div>
        <div class="trust-item"><span class="trust-icon"><i data-lucide="headphones" aria-hidden="true"></i></span><span><strong>Real people, ready to help</strong><span>Support when you need it</span></span></div>
        <div class="trust-item"><span class="trust-icon"><i data-lucide="lock-keyhole" aria-hidden="true"></i></span><span><strong>Your security comes first</strong><span>Protection that works quietly</span></span></div>
      </div>
    </section>

    <section class="section" id="banking" aria-labelledby="banking-title">
      <div class="section-inner">
        <div class="section-heading"><div><p class="eyebrow">A better everyday</p><h2 id="banking-title">Banking that keeps pace with you.</h2></div><p class="section-intro">From your first savings goal to your next big move, our tools stay clear and our advice stays human.</p></div>
        <div class="product-grid">
          <article class="product-card"><span class="card-icon"><i data-lucide="wallet-cards" aria-hidden="true"></i></span><h3>Everyday checking</h3><p>Spend confidently with no monthly maintenance fee and smart account alerts.</p><a class="arrow-link" href="#support">Learn about checking <i data-lucide="arrow-right" aria-hidden="true"></i></a></article>
          <article class="product-card"><span class="card-icon"><i data-lucide="piggy-bank" aria-hidden="true"></i></span><h3>Growing savings</h3><p>Put your goals within reach with competitive rates and a plan you can see.</p><a class="arrow-link" href="#support">Explore savings <i data-lucide="arrow-right" aria-hidden="true"></i></a></article>
          <article class="product-card"><span class="card-icon"><i data-lucide="house" aria-hidden="true"></i></span><h3>Home lending</h3><p>A steady guide for one of life's biggest decisions, from application to keys.</p><a class="arrow-link" href="#support">Find your next step <i data-lucide="arrow-right" aria-hidden="true"></i></a></article>
        </div>
      </div>
    </section>

    <section class="section cards-section" id="cards" aria-labelledby="cards-title">
      <div class="section-inner card-showcase">
        <div><p class="eyebrow">Cards with character</p><h2 id="cards-title">The right card for your everyday.</h2><p class="section-intro">Choose a card that fits the way you spend. Both come with practical protection and a little more breathing room.</p></div>
        <div class="card-stage" aria-label="Interactive card preview">
          <div class="bank-card bank-card-credit" tabindex="0" role="button" aria-pressed="false" aria-label="Vicboss credit card preview">
            <div class="card-top"><span class="card-name">Vicboss Bank</span><span class="card-chip"></span></div><span class="card-number">4582  9012  4478  0921</span><div class="card-bottom"><span>Credit</span><span>08 / 29</span></div>
          </div>
          <div class="bank-card bank-card-debit" tabindex="0" role="button" aria-pressed="false" aria-label="Vicboss debit card preview">
            <div class="card-top"><span class="card-name">Vicboss Bank</span><span class="card-chip"></span></div><span class="card-number">5391  2204  8810  3108</span><div class="card-bottom"><span>Debit</span><span>11 / 28</span></div>
          </div>
        </div>
        <div class="card-details"><h3>More control. Less second guessing.</h3><p>Instant purchase alerts, card controls in the app, and zero liability protection help you stay in charge wherever the day takes you.</p><a class="button button-outline" href="#support">Compare cards <i data-lucide="arrow-up-right" aria-hidden="true"></i></a></div>
      </div>
    </section>

    <section class="section money-section" aria-labelledby="money-title">
      <div class="section-inner money-grid">
        <div class="money-copy"><p class="eyebrow">A clearer view</p><h2 id="money-title">Know where you stand.</h2><p>Your money should feel understandable at a glance. See your balance, spot your progress, and make your next move with confidence.</p><a class="button button-dark" href="#support">See how it works <i data-lucide="arrow-up-right" aria-hidden="true"></i></a></div>
        <div class="money-panel" aria-label="Sample account overview">
          <div class="panel-topline"><strong>Everyday checking</strong><span>Updated just now</span></div>
          <div class="balance-row"><div><span>Available balance</span><strong>$4,280.64</strong></div><span class="balance-change"><i data-lucide="trending-up" aria-hidden="true"></i> 12.4% this month</span></div>
          <div class="spend-line" aria-label="67 percent of monthly spending plan used"><span></span></div><div class="spend-labels"><span>Monthly plan</span><span>$1,340 of $2,000</span></div>
          <div class="tool-list"><div class="tool-item"><i data-lucide="bell-ring" aria-hidden="true"></i><strong>Smart alerts</strong><span>Stay ahead of activity</span></div><div class="tool-item"><i data-lucide="target" aria-hidden="true"></i><strong>Set goals</strong><span>Make progress visible</span></div><div class="tool-item"><i data-lucide="scan-search" aria-hidden="true"></i><strong>Track spending</strong><span>See the bigger picture</span></div></div>
        </div>
      </div>
    </section>

    <section class="security-section" aria-labelledby="security-title">
      <div class="section-inner security-grid">
        <div class="security-copy"><p class="eyebrow">Quietly protected</p><h2 id="security-title">Your attention belongs elsewhere.</h2><p>Our security tools work in the background, so you can get on with the things that need you.</p></div>
        <div class="security-list"><div class="security-item"><i data-lucide="fingerprint" aria-hidden="true"></i><strong>Identity checks</strong><span>Extra verification when it matters.</span></div><div class="security-item"><i data-lucide="bell-ring" aria-hidden="true"></i><strong>Instant alerts</strong><span>Know about every important change.</span></div><div class="security-item"><i data-lucide="shield-check" aria-hidden="true"></i><strong>Zero liability</strong><span>Support if an eligible card purchase is unauthorized.</span></div></div>
      </div>
    </section>

    <section class="section trust-section" aria-labelledby="trust-title">
      <div class="section-inner trust-content">
        <div class="trust-heading"><p class="eyebrow">The clear promise</p><h2 id="trust-title">Trust should be easy to recognize.</h2><p>We explain the important details, protect your information, and stay available when you need a person.</p></div>
        <div class="trust-principles">
          <article class="trust-principle"><span class="principle-number">01</span><i data-lucide="receipt-text" aria-hidden="true"></i><div><h3>Clear by design</h3><p>Simple language, visible fees, and no surprises hidden in the fine print.</p></div></article>
          <article class="trust-principle"><span class="principle-number">02</span><i data-lucide="message-circle-heart" aria-hidden="true"></i><div><h3>Human when it counts</h3><p>Helpful support from people who listen and explain the next step.</p></div></article>
          <article class="trust-principle"><span class="principle-number">03</span><i data-lucide="accessibility" aria-hidden="true"></i><div><h3>Open to everyone</h3><p>Thoughtful digital and personal banking experiences for every customer.</p></div></article>
        </div>
      </div>
    </section>

    <section class="section" id="story" aria-labelledby="story-title">
      <div class="section-inner story-grid">
        <img class="story-image" src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85" alt="Friends sharing a relaxed conversation outdoors" loading="lazy" />
        <div class="story-copy"><p class="eyebrow">The Vicboss difference</p><h2 id="story-title">Money is personal. Banking should be too.</h2><p>We started Vicboss Bank because financial confidence should not require a finance degree. Today, we pair useful technology with people who listen first and explain things clearly.</p><p class="quote">“The bank that makes the complicated feel doable.”</p></div>
      </div>
    </section>

    <section class="section careers-section" id="careers" aria-labelledby="careers-title">
      <div class="section-inner careers-grid">
        <div class="careers-copy"><p class="eyebrow">Build what matters</p><h2 id="careers-title">Bring your point of view to banking.</h2><p>We are building a more human financial experience, and we are looking for thoughtful people to help shape it.</p><div class="career-perks"><span><i data-lucide="heart-handshake" aria-hidden="true"></i>Purpose-led work</span><span><i data-lucide="sparkles" aria-hidden="true"></i>Room to grow</span><span><i data-lucide="users" aria-hidden="true"></i>A team that listens</span></div></div>
        <form class="career-form" id="career-form">
          <div class="form-heading"><strong>Start a conversation</strong><span>Tell us a little about yourself.</span></div>
          <label for="career-name">Full name</label><input id="career-name" name="name" type="text" autocomplete="name" required />
          <label for="career-email">Email address</label><input id="career-email" name="email" type="email" autocomplete="email" required />
          <label for="career-interest">Area of interest</label><select id="career-interest" name="interest" required><option value="">Choose an area</option><option>Customer care</option><option>Technology</option><option>Risk and security</option><option>Branch banking</option></select>
          <button class="button button-dark" type="submit">Submit interest <i data-lucide="arrow-up-right" aria-hidden="true"></i></button>
          <p class="form-status" id="career-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>

    <section class="section complaint-section" id="complaints" aria-labelledby="complaint-title">
      <div class="section-inner complaint-grid">
        <div class="complaint-copy"><p class="eyebrow">Customer care</p><h2 id="complaint-title">We want to hear what went wrong.</h2><p>Share your complaint directly with our care team on WhatsApp. Include enough detail for us to understand what happened and how we can help.</p><div class="contact-list"><a href="tel:+2347079057773"><i data-lucide="phone" aria-hidden="true"></i><span><strong>Call us</strong>+234 707 905 7773</span></a><a href="mailto:88victorchris@gmail.com"><i data-lucide="mail" aria-hidden="true"></i><span><strong>Email us</strong>88victorchris@gmail.com</span></a><a href="https://wa.me/2347079057773" target="_blank" rel="noopener noreferrer"><i data-lucide="message-circle" aria-hidden="true"></i><span><strong>WhatsApp</strong>Start a direct conversation</span></a></div></div>
        <form class="complaint-form" id="complaint-form">
          <div class="form-heading"><strong>Make a complaint</strong><span>Your message opens in WhatsApp for direct support.</span></div>
          <label for="complaint-name">Full name</label><input id="complaint-name" name="name" type="text" autocomplete="name" required />
          <label for="complaint-email">Email address</label><input id="complaint-email" name="email" type="email" autocomplete="email" required />
          <label for="complaint-message">What happened?</label><textarea id="complaint-message" name="message" rows="5" required></textarea>
          <button class="button button-dark" type="submit">Send on WhatsApp <i data-lucide="send" aria-hidden="true"></i></button>
          <p class="form-status" id="complaint-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>

    <section class="support-band" id="support" aria-labelledby="support-title">
      <div class="section-inner support-inner"><div><h2 id="support-title">A question is always welcome.</h2><p>Talk to a real member of our care team using the channel that suits you.</p></div><div class="support-actions"><a class="button button-dark" href="tel:+2347079057773"><i data-lucide="phone" aria-hidden="true"></i> Call +234 707 905 7773</a><a class="button button-outline" href="mailto:88victorchris@gmail.com">Email our team</a></div></div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand"><a class="brand" href="#top"><img class="brand-logo" src="./public/logo.svg" alt="" aria-hidden="true" /><span>Vicboss Bank</span></a><p class="footer-copy">A modern bank with a human point of view.</p></div>
      <div class="footer-column"><h3>Explore</h3><div class="footer-links"><a href="#banking">Checking</a><a href="#banking">Savings</a><a href="#cards">Cards</a></div></div>
      <div class="footer-column"><h3>Company</h3><div class="footer-links"><a href="#story">Our approach</a><a href="#careers">Careers</a><a href="#support">Contact</a></div></div>
      <div class="footer-column"><h3>Connect</h3><div class="footer-links"><a href="#complaints">Help centre</a><a href="https://wa.me/2347079057773" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="mailto:88victorchris@gmail.com">Email</a></div></div>
    </div>
    <div class="footer-legal">© 2026 Vicboss Bank. Member FDIC. Equal Housing Lender.</div>
  </footer>
`;

const menuToggle = document.querySelector('.menu-toggle');
const primaryNavigation = document.querySelector('.primary-nav');
const menuLinks = document.querySelectorAll('.primary-nav a');

// Keep the mobile navigation state and focus behavior in one place.
const setMenuState = (isOpen, shouldRestoreFocus = false) => {
  primaryNavigation.classList.toggle('is-open', isOpen);
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  menuToggle.innerHTML = `<i data-lucide="${isOpen ? 'x' : 'menu'}" aria-hidden="true"></i>`;
  window.lucide?.createIcons();
  if (shouldRestoreFocus) menuToggle.focus();
};

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') !== 'true';
  setMenuState(isOpen);
});

menuLinks.forEach((link) => {
  link.addEventListener('click', () => {
    setMenuState(false);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuState(false, true);
  }
});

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
    card.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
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
document.querySelector('#career-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const status = document.querySelector('#career-status');
  status.textContent = 'Thanks for your interest. Our team will be in touch soon.';
  event.currentTarget.reset();
});

// Build a user-reviewed WhatsApp complaint message from the form fields.
document.querySelector('#complaint-form').addEventListener('submit', (event) => {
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

window.lucide?.createIcons();
}
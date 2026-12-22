document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('pageHeader');
  const mobileButton = document.getElementById('mobileMenuButton');
  const mobileNav = document.getElementById('mobileNav');
  const whatsappButtons = document.querySelectorAll('.whatsapp-fab');
  const filterButtons = document.querySelectorAll('.filter-button');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const bookingForm = document.getElementById('bookingForm');
  const contactForm = document.getElementById('contactForm');
  const feedbackMessage = document.getElementById('feedbackMessage');
  const contactMessage = document.getElementById('contactMessage');
  const openExternalButtons = document.querySelectorAll('[data-external]');

  const state = {
    activeFilter: 'all',
    activeLightboxIndex: 0,
    activeTestimonialsIndex: 0,
    testimonialsTimer: null,
  };

  function updateHeader() {
    if (!header) return;
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }

  function toggleMobileNav() {
    if (!mobileNav) return;
    const open = mobileNav.classList.toggle('open');
    mobileNav.setAttribute('aria-hidden', String(!open));
  }

  function closeMobileNav() {
    if (!mobileNav) return;
    mobileNav.classList.remove('open');
    mobileNav.setAttribute('aria-hidden', 'true');
  }

  function setWhatsappLinks() {
    const links = [...whatsappButtons, ...Array.from(document.querySelectorAll('a[data-whatsapp]'))];
    links.forEach((button) => {
      if (SITE_CONFIG.whatsappNumber) {
        const encodedText = encodeURIComponent('Hello Vertex Studio, I would like to enquire about your photography services.');
        const url = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodedText}`;
        button.href = url;
      }
    });
  }

  function getVisibleGalleryItems() {
    return Array.from(galleryItems).filter(
      (item) => state.activeFilter === 'all' || item.dataset.category === state.activeFilter
    );
  }

  function filterGallery(category) {
    state.activeFilter = category;
    galleryItems.forEach((item) => {
      const itemCategory = item.dataset.category;
      item.style.display = category === 'all' || itemCategory === category ? 'block' : 'none';
    });
  }

  function openLightbox(visibleIndex) {
    if (!lightbox || !lightboxImage || !lightboxCaption) return;
    const visible = getVisibleGalleryItems();
    const current = visible[visibleIndex];
    if (!current) return;
    const image = current.querySelector('img');
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = `${current.dataset.category.replace('-', ' ')} • ${visibleIndex + 1}/${visible.length}`;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    state.activeLightboxIndex = visibleIndex;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  function showLightboxImage(index) {
    const visible = getVisibleGalleryItems();
    if (!visible.length) return;
    const nextIndex = (index + visible.length) % visible.length;
    openLightbox(nextIndex);
  }

  function handleLightboxKey(event) {
    if (!lightbox || !lightbox.classList.contains('open')) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') showLightboxImage(state.activeLightboxIndex - 1);
    if (event.key === 'ArrowRight') showLightboxImage(state.activeLightboxIndex + 1);
  }

  function validateForm(form) {
    const errors = [];
    const formData = new FormData(form);
    const values = Object.fromEntries(formData.entries());

    if (!values.name?.trim()) errors.push('Name is required.');
    if (form.id === 'bookingForm' || form.id === 'contactForm') {
      if (!values.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.push('A valid email is required.');
    }
    if (form.id === 'bookingForm') {
      if (!values.phone?.trim()) errors.push('Phone number is required.');
      if (!values.eventType?.trim()) errors.push('Event type is required.');
      if (!values.eventDate?.trim()) errors.push('Event date is required.');
      if (values.eventDate && new Date(values.eventDate) < new Date(new Date().toISOString().split('T')[0])) errors.push('Event date cannot be in the past.');
      if (!values.message?.trim()) errors.push('Please tell us about your event.');
    }
    if (form.id === 'contactForm') {
      if (!values.phone?.trim()) errors.push('Phone is required.');
      if (!values.subject?.trim()) errors.push('Subject is required.');
      if (!values.message?.trim()) errors.push('Message cannot be empty.');
    }
    return { errors, values };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.target;
    const feedback = form.id === 'bookingForm' ? feedbackMessage : contactMessage;
    if (!feedback) return;

    const { errors, values } = validateForm(form);
    if (errors.length) {
      feedback.textContent = errors[0];
      feedback.classList.add('alert');
      return;
    }

    feedback.textContent = 'Sending...';
    feedback.classList.remove('alert');
    const endpoint = form.id === 'bookingForm' ? '/api/bookings' : '/api/contact';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Submission failed.');
      form.reset();
      feedback.textContent = result.message || 'Thank you! Your enquiry has been submitted successfully. Our team will contact you shortly.';
      feedback.classList.add('alert');
    } catch (error) {
      feedback.textContent = error.message || 'Something went wrong. Please try again.';
      feedback.classList.add('alert');
    }
  }

  function setGalleryListeners() {
    galleryItems.forEach((item) => {
      const activate = () => {
        const visible = getVisibleGalleryItems();
        const visibleIdx = visible.indexOf(item);
        if (visibleIdx !== -1) openLightbox(visibleIdx);
      };
      item.addEventListener('click', activate);
      item.addEventListener('keypress', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
    });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', () => showLightboxImage(state.activeLightboxIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => showLightboxImage(state.activeLightboxIndex + 1));
    document.addEventListener('keydown', handleLightboxKey);
    lightbox?.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
  }

  function buildInitials(name) {
    const parts = String(name || 'VS').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    return String(name || 'VS').slice(0, 2).toUpperCase();
  }

  function createTestimonialElement(item, hidden) {
    const article = document.createElement('article');
    article.className = hidden ? 'testimonial-card hidden' : 'testimonial-card';

    const quote = document.createElement('p');
    quote.textContent = `"${item.message}"`;

    const meta = document.createElement('div');
    meta.className = 'testimonial-meta';

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = buildInitials(item.name);

    const clientInfo = document.createElement('div');
    clientInfo.className = 'client-info';
    const heading = document.createElement('h4');
    heading.textContent = item.name;
    const eventSpan = document.createElement('span');
    eventSpan.textContent = item.eventType;
    clientInfo.append(heading, eventSpan);

    meta.append(avatar, clientInfo);

    const rating = document.createElement('div');
    rating.className = 'rating';
    const stars = Math.min(5, Math.max(1, Number(item.rating) || 5));
    rating.textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);

    article.append(quote, meta, rating);
    return article;
  }

  async function initTestimonials() {
    const slider = document.querySelector('.testimonial-slider');
    if (!slider) return;

    try {
      const response = await fetch('/api/testimonials');
      if (response.ok) {
        const items = await response.json();
        if (Array.isArray(items) && items.length > 0) {
          slider.innerHTML = '';
          items.forEach((item, idx) => slider.appendChild(createTestimonialElement(item, idx !== 0)));

          const dotsContainer = document.querySelector('.slider-dots');
          if (dotsContainer) {
            dotsContainer.innerHTML = '';
            items.forEach((_, idx) => {
              const dot = document.createElement('button');
              dot.type = 'button';
              dot.className = idx === 0 ? 'dot active' : 'dot';
              dot.setAttribute('aria-label', `Slide ${idx + 1}`);
              dotsContainer.appendChild(dot);
            });
          }
        }
      }
    } catch (_) {
      // Keep server-rendered fallback testimonials if API is unreachable
    }

    const testimonials = slider.querySelectorAll('.testimonial-card');
    const testimonialNext = document.getElementById('testimonialNext');
    const testimonialPrev = document.getElementById('testimonialPrev');
    const testimonialDots = document.querySelectorAll('.dot');

    if (testimonials.length === 0) return;

    function showTestimonial(index) {
      testimonials.forEach((card, idx) => card.classList.toggle('hidden', idx !== index));
      testimonialDots.forEach((dot, idx) => dot.classList.toggle('active', idx === index));
      state.activeTestimonialsIndex = index;
    }

    function nextTestimonial() {
      showTestimonial((state.activeTestimonialsIndex + 1) % testimonials.length);
    }

    function prevTestimonial() {
      showTestimonial((state.activeTestimonialsIndex - 1 + testimonials.length) % testimonials.length);
    }

    testimonialNext?.addEventListener('click', nextTestimonial);
    testimonialPrev?.addEventListener('click', prevTestimonial);
    testimonialDots.forEach((dot, idx) => dot.addEventListener('click', () => showTestimonial(idx)));

    if (testimonials.length > 1) {
      if (state.testimonialsTimer) clearInterval(state.testimonialsTimer);
      state.testimonialsTimer = setInterval(nextTestimonial, 8000);
    }
    showTestimonial(0);
  }

  function initBookingEnhancements() {
    if (!bookingForm) return;
    const dateInput = document.getElementById('eventDate');
    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
    }
    const params = new URLSearchParams(window.location.search);
    const pkg = params.get('package');
    const messageInput = document.getElementById('message');
    if (pkg && messageInput && !messageInput.value.trim()) {
      messageInput.value = `Interested in the ${pkg} package.`;
    }
  }

  function initSectionReveal() {
    const sections = document.querySelectorAll('.section');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('reveal-visible');
      });
    }, { threshold: 0.15 });
    sections.forEach((section) => observer.observe(section));
  }

  updateHeader();
  setWhatsappLinks();
  initSectionReveal();
  initBookingEnhancements();

  window.addEventListener('scroll', updateHeader);
  mobileButton?.addEventListener('click', toggleMobileNav);
  mobileNav?.addEventListener('click', closeMobileNav);
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');
      filterGallery(button.dataset.filter);
    });
  });
  setGalleryListeners();
  initTestimonials();
  if (bookingForm) bookingForm.addEventListener('submit', handleSubmit);
  if (contactForm) contactForm.addEventListener('submit', handleSubmit);
  openExternalButtons.forEach((btn) => {
    btn.addEventListener('click', () => window.open(btn.dataset.external, '_blank', 'noopener'));
  });
});

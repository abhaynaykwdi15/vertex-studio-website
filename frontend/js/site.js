document.addEventListener('DOMContentLoaded', () => {
  const whatsappLinks = document.querySelectorAll('.whatsapp-fab, a[data-whatsapp]');
  const whatsappText = 'Hello Vertex Studio, I would like to enquire about your photography services.';
  const whatsappHref = SITE_CONFIG.whatsappNumber
    ? `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(whatsappText)}`
    : '#';
  whatsappLinks.forEach((link) => link.setAttribute('href', whatsappHref));

  const mapIframe = document.querySelector('iframe[data-config="googleMapsUrl"]');
  if (mapIframe && (SITE_CONFIG.googleMapsEmbedUrl || SITE_CONFIG.googleMapsUrl)) {
    mapIframe.src = SITE_CONFIG.googleMapsEmbedUrl || SITE_CONFIG.googleMapsUrl;
  }

  const mapExternalLink = document.querySelector('a[data-config-href="googleMapsUrl"]');
  if (mapExternalLink && SITE_CONFIG.googleMapsUrl) {
    mapExternalLink.href = SITE_CONFIG.googleMapsUrl;
  }

  const phoneText = document.querySelectorAll('[data-config="phoneNumber"]');
  const emailText = document.querySelectorAll('[data-config="emailAddress"]');
  const instagramText = document.querySelectorAll('[data-config="instagramHandle"]');
  const addressText = document.querySelectorAll('[data-config="address"]');
  const instagramLinks = document.querySelectorAll('[data-config-href="instagramUrl"]');
  const facebookLinks = document.querySelectorAll('[data-config-href="facebookUrl"]');
  const youtubeLinks = document.querySelectorAll('[data-config-href="youtubeUrl"]');

  phoneText.forEach((el) => { el.textContent = SITE_CONFIG.phoneNumber || '+91 XXXXXXXXXX'; });
  emailText.forEach((el) => { el.textContent = SITE_CONFIG.emailAddress || 'hello@example.com'; });
  instagramText.forEach((el) => { el.textContent = `@${SITE_CONFIG.instagramHandle}`; });
  addressText.forEach((el) => { el.textContent = SITE_CONFIG.address || 'Your Studio Address'; });
  instagramLinks.forEach((el) => {
    el.href = SITE_CONFIG.instagramUrl || `https://www.instagram.com/${SITE_CONFIG.instagramHandle}`;
  });
  facebookLinks.forEach((el) => { el.href = SITE_CONFIG.facebookUrl || '#'; });
  youtubeLinks.forEach((el) => { el.href = SITE_CONFIG.youtubeUrl || '#'; });

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) {
    const base =
      SITE_CONFIG.canonicalUrl && !SITE_CONFIG.canonicalUrl.includes('yourdomain.com')
        ? SITE_CONFIG.canonicalUrl
        : window.location.origin;
    canonical.href = base + window.location.pathname;
  }
});

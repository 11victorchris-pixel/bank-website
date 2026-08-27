const form = document.querySelector('#sign-in-form');
const status = document.querySelector('#sign-in-status');
const whatsappButton = document.querySelector('#send-whatsapp');

// Build the message only when the user chooses the WhatsApp action.
const createWhatsAppUrl = () => {
  const formData = new FormData(form);
  const message = [
    'Vicboss Bank contact request',
    `Name: ${formData.get('name')}`,
    `Email: ${formData.get('email')}`,
    `Phone: ${formData.get('phone')}`,
    `Reason: ${formData.get('reason')}`,
    `Preferred contact time: ${formData.get('contactTime')}`,
    `Message: ${formData.get('message')}`
  ].join('\n');
  return `https://wa.me/2347079057773?text=${encodeURIComponent(message)}`;
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  // This is a frontend demo access flag, not secure authentication.
  sessionStorage.setItem('vicboss-access', 'granted');
  window.location.href = './index.html';
});

whatsappButton.addEventListener('click', () => {
  if (!form.reportValidity()) return;
  const whatsappUrl = createWhatsAppUrl();
  const whatsappWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  if (whatsappWindow) {
    status.textContent = 'WhatsApp opened with your message ready for review.';
  } else {
    status.textContent = 'Popup blocked. ';
    const fallbackLink = document.createElement('a');
    fallbackLink.href = whatsappUrl;
    fallbackLink.target = '_blank';
    fallbackLink.rel = 'noopener noreferrer';
    fallbackLink.textContent = 'Open WhatsApp';
    status.append(fallbackLink, ' to review and send.');
  }
});
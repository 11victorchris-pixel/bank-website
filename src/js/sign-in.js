const form = document.querySelector('#sign-in-form');
const password = document.querySelector('#sign-in-password');
const passwordToggle = document.querySelector('.password-toggle');
const status = document.querySelector('#sign-in-status');

passwordToggle.addEventListener('click', () => {
  const isVisible = password.type === 'text';
  password.type = isVisible ? 'password' : 'text';
  passwordToggle.textContent = isVisible ? 'Show' : 'Hide';
  passwordToggle.setAttribute('aria-label', isVisible ? 'Show password' : 'Hide password');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  status.textContent = 'Demo mode: sign-in processing is not connected to a backend yet.';
});
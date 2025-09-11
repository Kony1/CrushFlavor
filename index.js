const btn = document.querySelector('.btn-signup');
const form = document.getElementById('signup-form');

btn.addEventListener('click', () => {
  form.classList.toggle('hidden'); // přepíná viditelnost formuláře
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  alert('Formulář odeslán!');
});



const btnLogin = document.querySelector('.btn-login');
const loginFormWrapper = document.getElementById('login-form');
const loginForm = document.getElementById('loginForm');

btnLogin.addEventListener('click', () => {
  loginFormWrapper.classList.toggle('hidden');
});

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const password = document.getElementById('login-password').value;
  const confirmPassword = document.getElementById('login-confirm-password').value;

  if (password !== confirmPassword) {
    alert('Hesla se neshodují!');
    return;
  }

  // sem můžeš přidat autentizaci na backend
  alert('Přihlášení proběhlo!');
  loginFormWrapper.classList.add('hidden'); // schovat formulář
  loginForm.reset(); // vyčistit formulář
});

document.addEventListener('DOMContentLoaded', () => {
  // --- LOGIN/SIGNUP ---
  const btnLogin = document.querySelector('.btn-login-toggle');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  btnLogin.addEventListener('click', () => {
    loginForm.classList.toggle('hidden');
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      alert('Please fill in all fields!');
      return;
    }

    alert('Přihlášení proběhlo!');
    loginForm.classList.add('hidden');
    loginForm.reset();
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newEmail = document.getElementById('newEmail').value;
    const newPassword = document.getElementById('newPassword').value;

    if (!newEmail || !newPassword) {
      alert('Please fill in all fields!');
      return;
    }

    alert('Účet byl vytvořen!');
    signupForm.classList.add('hidden');
    signupForm.reset();
  });

  window.switchToSignup = () => {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
  };

  window.switchToLogin = () => {
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
  };

  // --- ADD RECIPE ---
  const btnAddRecipe = document.querySelector('button.btn-add');
  const addRecipeForm = document.getElementById('addRecipeForm');

  btnAddRecipe.addEventListener('click', () => {
    addRecipeForm.classList.toggle('hidden');
  });

  addRecipeForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('recipe-name').value;
    const ingredients = document.getElementById('recipe-ingredients').value;
    const instructions = document.getElementById('recipe-instructions').value;

    if (!name || !ingredients || !instructions) {
      alert('Vyplň všechny položky!');
      return;
    }

    try {
      const res = await fetch('/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, ingredients, instructions })
      });

      const data = await res.json();

      if (res.ok) {
        alert('Recept vložen: ' + data.name);

        addRecipeForm.reset();
        addRecipeForm.classList.add('hidden');

        // Přidání receptu do gridu
        const recipeGrid = document.querySelector('.recipe-grid');
        const newCard = document.createElement('div');
        newCard.classList.add('recipe-card');
        newCard.innerHTML = `
          <img src="https://source.unsplash.com/600x400/?food" alt="${data.name}">
          <div class="card-overlay">
            <h2>${data.name}</h2>
            <p>${ingredients}</p>
          </div>
        `;
        recipeGrid.prepend(newCard);
        console.log('Uložený recept:', data);

      } else {
        alert('Chyba při vkládání: ' + JSON.stringify(data));
      }
    } catch (err) {
      alert('Chyba serveru: ' + err.message);
    }
  });
});

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const btnLogin = document.querySelector('.btn-login-toggle');
  const btnAddRecipe = document.querySelectorAll('button.btn-add');
  const addRecipeForm = document.getElementById('addRecipeForm');

  // --- LOGIN/SIGNUP ---
  btnLogin.addEventListener('click', () => loginForm.classList.toggle('hidden'));
  window.switchToSignup = () => { loginForm.classList.add('hidden'); signupForm.classList.remove('hidden'); };
  window.switchToLogin = () => { signupForm.classList.add('hidden'); loginForm.classList.remove('hidden'); };

  loginForm.addEventListener('submit', e => { e.preventDefault(); alert('Přihlášení proběhlo!'); loginForm.classList.add('hidden'); loginForm.reset(); });
  signupForm.addEventListener('submit', e => { e.preventDefault(); alert('Účet byl vytvořen!'); signupForm.classList.add('hidden'); signupForm.reset(); });

  // --- ADD RECIPE ---

  btnAddRecipe.forEach(btn =>{
    btn.addEventListener('click', () => addRecipeForm.classList.toggle('hidden'))
    });

  addRecipeForm.addEventListener('submit', async e => {
    e.preventDefault();
    const formData = new FormData(addRecipeForm);

    try {
      const res = await fetch('/recipes', { method: 'POST', body: formData });
      const data = await res.json();
      if (res.ok) {
        alert('Recept vložen: ' + data.name);
        addRecipeForm.reset();
        addRecipeForm.classList.add('hidden');
        loadRecipes();
      } else {
        alert('Chyba při vkládání: ' + JSON.stringify(data));
      }
    } catch (err) { alert('Chyba serveru: ' + err.message); }
  });

  // --- LOAD RECIPES ---
  async function loadRecipes() {
    try {
      const res = await fetch('/recipes');
      if (!res.ok) throw new Error('Fetch failed: ' + res.status);
      const recipes = await res.json();
      const recipeGrid = document.querySelector('.recipe-grid');
      recipeGrid.innerHTML = '';

      recipes.forEach(r => {
        const card = document.createElement('div');
        card.classList.add('recipe-card');
        card.innerHTML = `
          <img src="${r.image_url || 'https://source.unsplash.com/600x400/?food'}" alt="${r.name}">
          <div class="card-overlay">
            <h2>${r.name}</h2>
            <p>${r.ingredients}</p>
            <div class="rating" data-id="${r.id}">${renderStars(r.rating)}</div>
          </div>
        `;
        recipeGrid.appendChild(card);
      });

      // Klikací hodnocení
      document.querySelectorAll('.rating').forEach(el => {
        el.addEventListener('click', async ev => {
          const id = ev.currentTarget.dataset.id;
          const rating = prompt('Zadej hodnocení 1-5:');
          const num = parseFloat(rating);
          if (!num || num < 1 || num > 5) return alert('Hodnocení musí být 1-5');
          try {
            const res = await fetch(`/recipes/${id}/rate`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ rating: num })
            });
            if (res.ok) loadRecipes();
          } catch (err) { console.error(err); }
        });
      });

    } catch (err) { console.error('Chyba při načítání receptů:', err); }
  }

  function renderStars(rating) {
    const fullStars = Math.round(rating || 0);
    return '★'.repeat(fullStars) + '☆'.repeat(5 - fullStars);
  }

  loadRecipes();
});

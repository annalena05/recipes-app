import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://ynzwjrpmrwggtsodtrwi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_BOIKfHV_KOv4SFHbmemTXw_7-lFo6WS';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('psw');
const loginError = document.getElementById('login-error');
const loginSection = document.getElementById('login-section');
const appSection = document.getElementById('app-section');
const recipesList = document.getElementById('recipes-list');
const filterBtn = document.getElementById('filter-ingredients-btn');
const randomBtn = document.getElementById('show-random-recipe-btn');
const showAllBtn = document.getElementById('show-all-btn');
const filterPanel = document.getElementById('filter-panel');
const filterTextInput = document.getElementById('filter-text');
const filterTimeInput = document.getElementById('filter-time');

let allRecipes = [];

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    loginError.textContent = error.message;
    return;
  }

  loginSection.hidden = true;
  appSection.hidden = false;
  loadRecipes();
});

filterBtn.addEventListener('click', () => {
  filterPanel.hidden = !filterPanel.hidden;
});

async function loadRecipes() {
  const { data, error } = await supabase
    .from('recipes')
    .select('*');

  if (error) {
    console.error('Fehler beim Laden der Rezepte:', error.message);
    return;
  }

  allRecipes = data ?? [];
}

function renderRecipes(recipes) {
  recipesList.textContent = '';
  for (const recipe of recipes) {
    const article = document.createElement('article');
    article.className = 'tinted-box';

    const heading = document.createElement('h2');
    heading.textContent = recipe.title;

    const meta = document.createElement('div');
    meta.className = 'recipe-meta';

    const time = document.createElement('p');
    time.className='recipe-meta__item';
    time.textContent = recipe.prep_time_minutes != null
      ? `Zubereitungszeit: ${recipe.prep_time_minutes} Min.`
      : 'Zubereitungszeit: –';

    const servings = document. createElement('p');
    servings.className = 'recipe-meta__item';
    if (recipe.servings != null) {
      const einheit = recipe.servings === 1 ? 'Portion' : 'Portionen';
      servings.textContent = `Menge: ${recipe.servings} ${einheit}`;
    } else {
      servings.textContent = 'Menge: –';
    }

    meta.append(time, servings);

    const ingredients = document.createElement('ul');
    if (Array.isArray(recipe.ingredients)) {
      recipe.ingredients.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'ingredient-item';

        const amountText = `${item.amount ?? ''} ${item.unit ?? ''}`.trim();
        if (amountText) {
          const amount = document.createElement('span');
          amount.className = 'mono-value ingredient-amount';
          amount.textContent = amountText;
          li.appendChild(amount);
        }

        const name = document.createElement('span');
        name.className = 'ingredient-name';
        name.textContent = item.name ?? '';
        li.appendChild(name);

        ingredients.appendChild(li);
      });
    }

    article.append(heading, meta, ingredients);

    recipesList.appendChild(article);
  }
}

function showRandomRecipe() {
  const recipes = allRecipes;

  if (!recipes || recipes.length == 0) {
    renderRecipes([]);
    return;
  }

  let randomIndex = Math.floor(Math.random() * recipes.length);

  // verhindert dass gleiches Rezept hintereinander angezeigt wird
  if (recipes.length > 1) {
    const currentHeading = recipesList.querySelector('h2')?.textContent;
    if (recipes[randomIndex].title === currentHeading) {
      randomIndex = (randomIndex + 1) % recipes.length;
    }
  }

  renderRecipes([recipes[randomIndex]]);
}
randomBtn.addEventListener('click', showRandomRecipe);

function showAllRecipes() {
  filterTextInput.value = '';
  filterTimeInput.value = '';
  renderRecipes(allRecipes);
}
showAllBtn.addEventListener('click', showAllRecipes);

function applyFilters() {
  const searchText = filterTextInput.value.trim().toLowerCase();
  const maxMinutes = Number(filterTimeInput.value);

  const filtered = allRecipes.filter((recipe) => {
    const matchesTitle = (recipe.title ?? '').toLowerCase().includes(searchText);
    const matchesIngredient = recipe.ingredients.some((item) =>
      item.name.toLowerCase().includes(searchText));
    const matchesText = !searchText || matchesTitle || matchesIngredient;
    const matchesTime = !maxMinutes || (recipe.prep_time_minutes ?? 0) <= maxMinutes;
    return matchesText && matchesTime;
  })
  renderRecipes(filtered);
}
filterTextInput.addEventListener('input', applyFilters);
filterTimeInput.addEventListener('input', applyFilters);

import { LABELS } from './labels.js';

function applyLabels() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key in LABELS) {
      el.textContent = LABELS[key];
    }
  });
}

applyLabels();

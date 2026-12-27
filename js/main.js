import { fetchRecipes } from './api/recipesApi.js';
import { appendRecipe, getRecipes, setActiveMode, setRecipes } from './state.js';
import { getCurrentHeading, renderRecipes, renderStatusMessage } from './ui/renderList.js';
import {
  bindFilterEvents,
  isFilterPanelVisible,
  resetFilters,
  setFilterPanelVisible
} from './ui/filters.js';
import { bindRecipeForm, setRecipeFormVisible } from './ui/recipeForm.js';
import { LABELS } from './labels.js';

const appSection = document.getElementById('app-section');
const filterBtn = document.getElementById('filter-ingredients-btn');
const randomBtn = document.getElementById('show-random-recipe-btn');
const showAllBtn = document.getElementById('show-all-btn');
const newRecipeBtn = document.getElementById('new-recipe-btn');

function applyLabels() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (key in LABELS) {
            el.textContent = LABELS[key];
        }
    });
}

function setMode(mode) {
    setActiveMode(mode);

    setFilterPanelVisible(mode === 'filter');
    setRecipeFormVisible(mode === 'create');

    if (mode !== 'filter') {
        resetFilters();
    }
}

async function loadRecipes() {
    renderStatusMessage('Lade Rezepte...');
    try {
        const data = await fetchRecipes();
        setRecipes(data);
        renderRecipes(getRecipes());
    } catch (err) {
        console.error(err);
        renderStatusMessage(err.message ?? 'Fehler beim Laden der Rezepte');
    }
}

function showRandomRecipe() {
    setMode('random');
    const recipes = getRecipes();

    if (recipes.length === 0) {
        renderRecipes([]);
        return;
    }

    let randomIndex = Math.floor(Math.random()*recipes.length);

    if (recipes.length > 1 ) {
        const currentHeading = getCurrentHeading();
        if (recipes[randomIndex].title === currentHeading) {
            randomIndex = (randomIndex + 1) % recipes.length;
        }
    }

    renderRecipes([recipes[randomIndex]]);
}

function showAllRecipes() {
    setMode('all');
    renderRecipes(getRecipes());
}

function toggleFilterMode() {
    if (isFilterPanelVisible()) {
        setMode('all');
        renderRecipes(getRecipes());
        return;
    }

    setMode('filter');
}

function openRecipeForm() {
    setMode('create');
}

function init() {
    applyLabels();

    if (appSection) {
        appSection.hidden = false;
    }

    filterBtn?.addEventListener('click', toggleFilterMode);
    randomBtn?.addEventListener('click', showRandomRecipe);
    showAllBtn?.addEventListener('click', showAllRecipes);
    newRecipeBtn?.addEventListener('click', openRecipeForm);

    bindFilterEvents((filterFn) => {
        const filtered = filterFn(getRecipes());
        renderRecipes(filtered);
    });

    bindRecipeForm((createdRecipe) => {
        appendRecipe(createdRecipe);
        setMode('all');
        renderRecipes(getRecipes());
    });

    loadRecipes();

    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('./sw.js', { updateViaCache : 'none' }).catch((err) => {
                console.error('Service Worker Registrierung fehlgeschlagen:', err);
            });
        });
    }
}

init();
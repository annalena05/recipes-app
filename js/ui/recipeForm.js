import { createRecipe } from '../api/recipesApi.js';

const formSection = document.getElementById('recipe-form-section');
const form = document.getElementById('recipe-form');
const ingredientsContainer = document.getElementById('form-ingredients-list');
const addIngredientBtn = document.getElementById('add-ingredient-btn');
const statusEl = document.getElementById('recipe-form-status');
const tagsInput = document.getElementById('recipe-tags-input');
const tagsContainer = document.getElementById('form-tags-list');
let tags = [];

function createIngredientRow(prefill = {}) {
    const row = document.createElement('div');
    row.className = 'ingredient-row';

    const amountInput = document.createElement('input');
    amountInput.type = 'number';
    amountInput.step = 'any';
    amountInput.placeholder = 'Menge';
    amountInput.className = 'ing-amount';
    amountInput.value = prefill.amount ?? '';

    const unitInput = document.createElement('input');
    unitInput.type = 'text';
    unitInput.placeholder = 'Einheit (z. B. g, EL)';
    unitInput.className = 'ing-unit';
    unitInput.value = prefill.unit ?? '';

    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.placeholder = 'Zutat';
    nameInput.className = 'ing-name';
    nameInput.required = true;
    nameInput.value = prefill.name ?? '';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'ingredient-remove';
    removeBtn.textContent = 'x';
    removeBtn.setAttribute('aria-label', 'Zutat entfernen');
    removeBtn.addEventListener('click', () => {
        if (ingredientsContainer.children.length > 1) {
            row.remove();
        }
    });

    row.append(amountInput, unitInput, nameInput, removeBtn);
    return row;
}

export function setRecipeFormVisible(visible) {
    if (!formSection) return;
    formSection.hidden = !visible;
}

export function resetRecipeForm() {
    if (!form) return;
    form.reset();
    tags = [];
    renderTags();
    if (ingredientsContainer) {
        ingredientsContainer.textContent = '';
        ingredientsContainer.appendChild(createIngredientRow());
    }
    if (statusEl) statusEl.textContent = '';
}

function collectPayload() {
    const title = form.querySelector('#recipe-title')?.value.trim() ?? '';
    const prepTimeRaw = form.querySelector('#recipe-time')?.value;
    const servingsRaw = form.querySelector('#recipe-servings')?.value;
    const instructionsInput = form.querySelector('#recipe-instructions');

    if (!title) {
        throw new Error('Bitte einen Rezepttitel eingeben.');
    }

    const ingredients = [];
    ingredientsContainer?.querySelectorAll('.ingredient-row').forEach((row) => {
        const name = row.querySelector('.ing-name')?.value.trim() ?? '';
        if (!name) return;

        const amountVal = row.querySelector('.ing-amount')?.value;
        const unit = row.querySelector('.ing-unit')?.value.trim() ?? '';

        ingredients.push({
        amount: amountVal === '' ? null : Number(amountVal),
        unit: unit || null,
        name
        });
    });

    if (ingredients.length === 0) {
        throw new Error('Bitte mindestens eine Zutat angeben.');
    }

    const instructions = instructionsInput?.value.trim() ?? '';

    return {
        title,
        prep_time_minutes: prepTimeRaw === '' ? null : Number(prepTimeRaw),
        servings: servingsRaw === '' ? null : Number(servingsRaw),
        ingredients,
        instructions,
        tags
    };
}

export function bindRecipeForm(onCreated) {
    if (!form) return;

    resetRecipeForm();

    addIngredientBtn?.addEventListener('click', () => {
        ingredientsContainer?.appendChild(createIngredientRow());
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (statusEl) statusEl.textContent = 'Speichere Rezept...';

        try {
            const payload = collectPayload();
            const created = await createRecipe(payload);
            resetRecipeForm();
            if (statusEl) statusEl.textContent = 'Rezept gespeichert.';
            onCreated?.(created);
        } catch (err) {
            console.error(err);
            if (statusEl) statusEl.textContent = err.message ?? 'Speichern fehlgeschlagen';
        }
    });
}

function normalizeTag(raw) {
    return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function addTag(raw) {
    const tag = normalizeTag(raw);
    if (!tag || tags.includes(tag)) return;
    tags.push(tag);
    renderTags();
}

function removeTag(tagToRemove) {
    tags = tags.filter((t) => t !== tagToRemove);
    renderTags();
}

tagsInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
        e.preventDefault();
        addTag(tagsInput.value);
        tagsInput.value = '';
    } else if (e.key === 'Backspace' && !tagsInput.value && tags.length) {
        removeTag(tags[tags.length-1]);
    }
});

tagsInput.addEventListener('change', () => {
  tagsInput.value
    .split(',')
    .forEach((part) => addTag(part));
  tagsInput.value = '';
});

function renderTags() {
    if (!tagsContainer) return;
    tagsContainer.textContent = '';

    tags.forEach((tag) => {
        const chip = document.createElement('span');
        chip.className = 'tag-chip';

        const label = document.createElement('span');
        label.textContent = tag;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = '×';
        removeBtn.setAttribute('aria-label', `Tag ${tag} entfernen`);
        removeBtn.addEventListener('click', () => removeTag(tag));

        chip.append(label, removeBtn);
        tagsContainer.appendChild(chip);
    });
}
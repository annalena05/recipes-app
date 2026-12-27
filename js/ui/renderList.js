const recipesList = document.getElementById('recipes-list');

export function getCurrentHeading() {
    return recipesList?.querySelector('h2')?.textContent ?? '';
}

export function renderStatusMessage(message) {
    if (!recipesList) return;
    recipesList.textContent = '';
    const p = document.createElement('p');
    p.className = 'status-message';
    p.textContent = message;
    recipesList.appendChild(p);
}

export function renderRecipes(recipes) {
    if (!recipesList) return;
    recipesList.textContent = '';

    if (!Array.isArray(recipes) || recipes.length === 0) {
        renderStatusMessage('Keine Rezepte gefunden.');
        return;
    }

    for (const recipe of recipes) {
       const article = document.createElement('article');
       article.className = 'tinted-box';
       
       const heading = document.createElement('h2');
       heading.textContent = recipe.title ?? 'Unbenanntes Rezept';
       
       const meta = document.createElement('div');
       meta.className = 'recipe-meta';

       const time = document.createElement('p');
       time.className = 'recipe-meta__item';
       time.textContent = recipe.prep_time_minutes != null
            ? `Zubereitungszeit: ${recipe.prep_time_minutes} Min.`
            : 'Zubereitungszeit: -';
        
        const servings = document.createElement('p');
        servings.className = 'recipe-meta__item';
        if (recipe.servings != null) {
            const einheit = recipe.servings === 1 ? 'Portion' : 'Portionen';
            servings.textContent = `Menge: ${recipe.servings} ${einheit}`;
        } else {
            servings.textContent = 'Menge: -';
        }

        meta.append(time, servings);

        const ingredients = document.createElement('ul');
        if (Array.isArray(recipe.ingredients)) {
            for (const item of recipe.ingredients) {
                const li = document.createElement('li');
                li.className = 'ingredient-item';

                const amountText = `${item?.amount ?? ''} ${item?.unit ?? ''}`.trim();
                if (amountText) {
                    const amount = document.createElement('span');
                    amount.className = 'mono-value ingredient-amount';
                    amount.textContent = amountText;
                    li.appendChild(amount);
                }

                const name = document.createElement('span');
                name.className = 'ingredient-name';
                name.textContent = item?.name ?? '';
                li.appendChild(name);

                ingredients.appendChild(li);
            }
        }

        article.append(heading, meta, ingredients);
        recipesList.appendChild(article);
    }
}
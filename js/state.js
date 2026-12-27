let allRecipes = [];
let activeMode = 'all';

export function getRecipes() {
    return allRecipes;
}

export function setRecipes(recipes) {
    allRecipes = Array.isArray(recipes) ? recipes: [];
}

export function appendRecipe(recipe) {
    if (!recipe) return;
    allRecipes = [recipe, ...allRecipes];
}

export function getActiveMode() {
    return activeMode;
}

export function setActiveMode(mode) {
    activeMode = mode;
}
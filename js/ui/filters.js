const filterPanel = document.getElementById('filter-panel');
const filterTextInput = document.getElementById('filter-text');
const filterTimeInput = document.getElementById('filter-time');

export function setFilterPanelVisible(visible) {
    if (!filterPanel) return;
    filterPanel.hidden = !visible;
}

export function isFilterPanelVisible() {
    return Boolean(filterPanel && !filterPanel.hidden)
}

export function resetFilters() {
    if (filterTextInput) filterTextInput.value = '';
    if (filterTimeInput) filterTimeInput.value = '';
}

export function filterRecipes(recipes) {
    const searchText = (filterTextInput?.value ?? '').trim().toLowerCase();
    const maxMinutes = Number(filterTimeInput?.value ?? 0);

    return (recipes ?? []).filter((recipe) => {
        const title = (recipe.title ?? '').toLowerCase();
        const matchesTitle = title.includes(searchText);

        const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
        const matchesIngredient = ingredients.some((item) =>
            (item?.name ?? '').toLowerCase().includes(searchText)
        );

        const matchesText = !searchText || matchesTitle || matchesIngredient;
        const matchesTime = !maxMinutes || (recipe.prep_time_minutes ?? 0) <= maxMinutes;

        return matchesText && matchesTime;
    });
}

export function bindFilterEvents(onFilterChange) {
    const handler = () => onFilterChange(filterRecipes);
    filterTextInput?.addEventListener('input', handler);
    filterTimeInput?.addEventListener('input', handler);
}
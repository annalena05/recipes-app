import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://ynzwjrpmrwggtsodtrwi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_BOIKfHV_KOv4SFHbmemTXw_7-lFo6WS';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function fetchRecipes() {
    const { data, error } = await supabase
        .from('recipes')
        .select('*');

    if (error) {
        throw new Error(`Fehler beim Laden der Rezepte: ${error.message}`);
    }

    return data ?? [];
}

export async function createRecipe(recipePayload) {
    const { data, error } = await supabase
        .from('recipes')
        .insert([recipePayload])
        .select()
        .single();

    if (error) {
        throw new Error(`Fehler beim Speichern des Rezepts: ${error.message}`);
    }

    return data;
}

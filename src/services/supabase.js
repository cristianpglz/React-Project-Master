import { createClient } from '@supabase/supabase-js';

// Vite solo expone al navegador las variables de entorno cuyo nombre empieza por VITE_.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Cliente único compartido para autenticación y consultas a la tabla `watchlist`.
export const supabase = createClient(supabaseUrl, supabaseKey);

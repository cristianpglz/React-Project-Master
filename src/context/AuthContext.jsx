import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../services/supabase';

const AuthContext = createContext();

// Funciones estables fuera del componente para no recrearlas en cada render.
const signUp = (email, password) => supabase.auth.signUp({ email, password });
const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
const signOut = () => supabase.auth.signOut();

/**
 * Provee el usuario autenticado y las acciones de sesión (`signIn`, `signUp`, `signOut`)
 * a toda la aplicación mediante el hook `useAuth()`.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    // Recuperamos la sesión persistida al cargar o recargar la página.
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
      setLoadingAuth(false);
    });

    // Suscripción a cambios de sesión (login, logout o refresco de token).
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      setLoadingAuth(false);
    });

    return () => authListener.subscription.unsubscribe();
  }, []);

  // Memoizamos el objeto del contexto para evitar re-renderizaciones innecesarias en los consumidores.
  const contextValue = useMemo(
    () => ({ user, loadingAuth, signUp, signIn, signOut }),
    [user, loadingAuth]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

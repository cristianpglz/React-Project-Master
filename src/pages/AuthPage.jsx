import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Formulario dual de inicio de sesión y registro contra Supabase Auth.
 */
function AuthPage() {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    const authAction = isRegisterMode ? signUp : signIn;
    const { data, error } = await authAction(email, password);
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    // Si Supabase tiene activada la confirmación por correo, `data.session` llega null tras registrarse.
    if (isRegisterMode && !data.session) {
      setInfoMessage('¡Cuenta creada! Revisa tu correo para confirmarla.');
      return;
    }

    navigate('/');
  }

  return (
    <section className="container" style={{ paddingBlock: '3rem', maxWidth: '440px' }}>
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          padding: '2rem',
        }}
      >
        <h1>{isRegisterMode ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.4rem', fontSize: '0.9rem' }}>
          Guarda tu lista de animes en la nube con tu cuenta.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Correo electrónico"
            style={{
              padding: '0.65rem 1rem',
              background: 'var(--bg-main)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
            }}
          />

          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Contraseña (mín. 6 caracteres)"
            style={{
              padding: '0.65rem 1rem',
              background: 'var(--bg-main)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
            }}
          />

          {errorMessage && <p style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>{errorMessage}</p>}
          {infoMessage && <p style={{ color: 'var(--success)', fontSize: '0.9rem' }}>{infoMessage}</p>}

          <button
            type="submit"
            className="btn"
            disabled={isSubmitting}
            style={{ backgroundColor: 'var(--accent)', borderColor: 'var(--accent)' }}
          >
            {isSubmitting ? 'Enviando...' : isRegisterMode ? 'Registrarme' : 'Entrar'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setIsRegisterMode((previousMode) => !previousMode);
            setErrorMessage('');
            setInfoMessage('');
          }}
          style={{
            marginTop: '1.25rem',
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          {isRegisterMode ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
        </button>
      </div>
    </section>
  );
}

export default AuthPage;

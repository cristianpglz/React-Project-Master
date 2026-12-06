import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { WatchlistProvider } from './context/WatchlistContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import WatchlistPage from './pages/WatchlistPage';
import AuthPage from './pages/AuthPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Raíz de la aplicación.
 * `BrowserRouter` envuelve a `WatchlistProvider` para que el contexto pueda redirigir
 * a `/login` con `useNavigate()` cuando un visitante intenta guardar un anime sin sesión.
 */
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <WatchlistProvider>
          <div className="app-shell">
            <Navbar />
            <main className="app-main">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/watchlist" element={<WatchlistPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </WatchlistProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

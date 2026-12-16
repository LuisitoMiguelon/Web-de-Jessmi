import { FormEvent, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Ingresa tu usuario y contraseña');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const user = await login(username, password);
      if (user.rol === 'ADMIN') {
        navigate('/seleccionar-modo', { replace: true });
      } else {
        navigate('/ventas', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden flex items-center justify-center p-5">
      {/* Ondas decorativas fieles a la app */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-jessmi-yellow/85" />
      <div className="pointer-events-none absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-jessmi-black" />
      <div className="pointer-events-none absolute -bottom-20 -right-12 w-56 h-56 rounded-full bg-jessmi-yellow/90" />

      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-sm border border-jessmi-border rounded-2xl p-7 shadow-sm">
        <div className="flex flex-col items-center mb-6">
          <img src="/logo.png" alt="Ferretería JESSMI" className="w-44 h-auto object-contain mb-3" />
          <h1 className="text-xl font-black text-jessmi-black">Bienvenido de nuevo</h1>
          <p className="text-xs text-jessmi-textGray mt-1">Inicia sesión para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center border border-jessmi-border rounded-xl px-3 h-12 bg-white focus-within:border-jessmi-yellowDark">
            <User className="w-4 h-4 text-jessmi-textGray shrink-0" />
            <div className="w-px h-5 bg-jessmi-border mx-3" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Usuario"
              autoComplete="username"
              className="w-full text-sm text-jessmi-black outline-none bg-transparent"
            />
          </div>

          <div className="flex items-center border border-jessmi-border rounded-xl px-3 h-12 bg-white focus-within:border-jessmi-yellowDark">
            <Lock className="w-4 h-4 text-jessmi-textGray shrink-0" />
            <div className="w-px h-5 bg-jessmi-border mx-3" />
            <input
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              autoComplete="current-password"
              className="w-full text-sm text-jessmi-black outline-none bg-transparent"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="p-1 text-jessmi-textGray hover:text-jessmi-black"
            >
              {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p className="text-xs font-medium text-jessmi-debe bg-jessmi-debeBg px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            <span>{loading ? 'Validando...' : 'Iniciar Sesión'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

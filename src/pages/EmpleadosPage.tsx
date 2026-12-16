import { FormEvent, useEffect, useState } from 'react';
import { KeyRound, RefreshCw, Trash2, UserPlus } from 'lucide-react';
import { usuariosApi } from '../api/usuarios.api';
import type { RolUsuario, Usuario } from '../types';

export function EmpleadosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);

  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState<RolUsuario>('VENDEDOR');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'err'; text: string } | null>(null);

  const cargar = async () => {
    setLoading(true);
    try {
      setUsuarios(await usuariosApi.listar());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const crear = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !dni.trim() || !username.trim()) {
      setMsg({ tipo: 'err', text: 'Nombre, DNI y usuario son obligatorios.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      await usuariosApi.crear({
        nombre: nombre.trim(),
        dni: dni.trim(),
        username: username.trim().toLowerCase(),
        password: password.trim() || undefined,
        rol,
      });
      setNombre('');
      setDni('');
      setUsername('');
      setPassword('');
      setMsg({ tipo: 'ok', text: 'Usuario creado correctamente.' });
      await cargar();
    } catch (err) {
      setMsg({ tipo: 'err', text: err instanceof Error ? err.message : 'Error al crear' });
    } finally {
      setSaving(false);
    }
  };

  const resetear = async (u: Usuario) => {
    if (!window.confirm(`¿Resetear la clave de ${u.nombre} a 123456?`)) return;
    try {
      await usuariosApi.resetPassword(u.id);
      setMsg({ tipo: 'ok', text: `Clave de ${u.nombre} reseteada a 123456.` });
    } catch (err) {
      setMsg({ tipo: 'err', text: err instanceof Error ? err.message : 'Error' });
    }
  };

  const toggleEstado = async (u: Usuario) => {
    try {
      await usuariosApi.cambiarEstado(u.id, !u.activo);
      await cargar();
    } catch (err) {
      setMsg({ tipo: 'err', text: err instanceof Error ? err.message : 'Error' });
    }
  };

  const eliminar = async (u: Usuario) => {
    if (!window.confirm(`¿Eliminar a ${u.nombre}?`)) return;
    try {
      await usuariosApi.eliminar(u.id);
      await cargar();
    } catch (err) {
      setMsg({ tipo: 'err', text: err instanceof Error ? err.message : 'Error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-jessmi-black">Empleados</h1>
          <p className="text-xs text-jessmi-textGray">Gestión de cuentas de acceso</p>
        </div>
        <button
          type="button"
          onClick={cargar}
          className="px-3 py-2 rounded-xl border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      <form
        onSubmit={crear}
        className="p-4 rounded-xl border border-jessmi-border bg-jessmi-surface space-y-3"
      >
        <p className="text-xs font-bold uppercase text-jessmi-textGray">Crear nuevo usuario</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Nombre completo *"
            className="h-10 px-3 rounded-lg border border-jessmi-border bg-white text-xs outline-none focus:border-jessmi-yellowDark"
          />
          <input
            type="text"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            placeholder="DNI *"
            className="h-10 px-3 rounded-lg border border-jessmi-border bg-white text-xs outline-none focus:border-jessmi-yellowDark"
          />
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Usuario de acceso *"
            className="h-10 px-3 rounded-lg border border-jessmi-border bg-white text-xs outline-none focus:border-jessmi-yellowDark"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Contraseña (vacío = 123456)"
            className="h-10 px-3 rounded-lg border border-jessmi-border bg-white text-xs outline-none focus:border-jessmi-yellowDark"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRol('VENDEDOR')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                rol === 'VENDEDOR'
                  ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                  : 'bg-white border-jessmi-border text-jessmi-textGray'
              }`}
            >
              Repartidor / Vendedor
            </button>
            <button
              type="button"
              onClick={() => setRol('ADMIN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                rol === 'ADMIN'
                  ? 'bg-jessmi-yellowLight border-jessmi-yellowDark text-jessmi-black'
                  : 'bg-white border-jessmi-border text-jessmi-textGray'
              }`}
            >
              Administrador
            </button>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-jessmi-yellow hover:bg-jessmi-yellowDark text-jessmi-black font-bold text-xs flex items-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" />
            {saving ? 'Creando...' : 'Crear Usuario'}
          </button>
        </div>

        {msg && (
          <p
            className={`text-xs font-medium px-3 py-2 rounded-lg ${
              msg.tipo === 'ok'
                ? 'bg-jessmi-pagadoBg text-jessmi-pagado'
                : 'bg-jessmi-debeBg text-jessmi-debe'
            }`}
          >
            {msg.text}
          </p>
        )}
      </form>

      <div className="border border-jessmi-border rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-jessmi-surface border-b border-jessmi-border text-xs text-jessmi-textGray uppercase">
            <tr>
              <th className="py-2.5 px-4 text-left">Nombre / DNI</th>
              <th className="py-2.5 px-4 text-left">Usuario</th>
              <th className="py-2.5 px-4 text-left">Rol / Estado</th>
              <th className="py-2.5 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-jessmi-border">
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="py-3 px-4">
                  <p className="font-bold text-jessmi-black">{u.nombre}</p>
                  <p className="text-xs text-jessmi-textGray">DNI: {u.dni}</p>
                </td>
                <td className="py-3 px-4 text-xs font-semibold">{u.username}</td>
                <td className="py-3 px-4 text-xs">
                  <span className="px-2 py-0.5 rounded bg-jessmi-surface border border-jessmi-border font-bold">
                    {u.rol}
                  </span>
                  <span
                    className={`ml-2 px-2 py-0.5 rounded font-bold ${
                      u.activo !== false
                        ? 'bg-jessmi-pagadoBg text-jessmi-pagado'
                        : 'bg-jessmi-debeBg text-jessmi-debe'
                    }`}
                  >
                    {u.activo !== false ? 'Activo' : 'Suspendido'}
                  </span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => resetear(u)}
                      title="Resetear clave a 123456"
                      className="px-2.5 py-1.5 rounded-lg border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold flex items-center gap-1"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      123456
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleEstado(u)}
                      className="px-2.5 py-1.5 rounded-lg border border-jessmi-border hover:bg-jessmi-surface text-xs font-semibold"
                    >
                      {u.activo !== false ? 'Suspender' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminar(u)}
                      className="p-1.5 rounded-lg text-jessmi-debe hover:bg-jessmi-debeBg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

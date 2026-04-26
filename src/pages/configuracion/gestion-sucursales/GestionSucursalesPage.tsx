import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { apiClient } from '@/lib/api';
import { Error404 } from '@/errors/error-404';
import { Error500 } from '@/errors/error-500';
import { useRef } from 'react';

interface Sucursal {
  id?: number;
  nombre: string;
  encargado?: string;
  direccion: string;
  estado: number | string;
}

const initialSucursal: Sucursal = {
  nombre: '',
  encargado: '',
  direccion: '',
  estado: '1',
};

// Componente SucursalOptionsMenu extraído fuera del componente principal
function SucursalOptionsMenu({ onEdit }: { onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
        onClick={() => setOpen((v) => !v)}
        title="Opciones"
        aria-label="Opciones"
        type="button"
        style={{ zIndex: 51 }}
      >
        {/* Icono hamburguesa de 3 líneas */}
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <div
          style={{
            position: 'fixed',
            top: menuRef.current ? menuRef.current.getBoundingClientRect().bottom + 4 : 0,
            left: menuRef.current ? menuRef.current.getBoundingClientRect().left : 0,
            zIndex: 1000,
          }}
          className="rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 border border-gray-200"
        >
          <div className="py-1">
            <button
              className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => { setOpen(false); onEdit(); }}
            >
              {/* Ícono lápiz */}
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6" />
              </svg>
              Editar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function GestionSucursalesPage() {
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [formSucursal, setFormSucursal] = useState<Sucursal>(initialSucursal);
  const [openModal, setOpenModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [globalError, setGlobalError] = useState<'404' | '500' | null>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [searchSucursal, setSearchSucursal] = useState('');

  useEffect(() => {
    fetchSucursales();
  }, []);

  const fetchSucursales = async () => {
    try {
      const res = await apiClient.request('/sucursal');
      if (!res.ok) {
        if (res.status === 404) setGlobalError('404');
        else setGlobalError('500');
        return;
      }
      setGlobalError(null);
      const data = await res.json();
      setSucursales(Array.isArray(data) ? data : data.content || []);
    } catch {
      setGlobalError('500');
      setSucursales([]);
    }
  };

  const showSuccessModal = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormSucursal(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        nombre: formSucursal.nombre,
        encargado: formSucursal.encargado,
        direccion: formSucursal.direccion,
        estado: parseInt(formSucursal.estado as string, 10),
      };
      let res;
      if (editId) {
        res = await apiClient.request(`/sucursal/${editId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await apiClient.request('/sucursal', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(`Error: ${res.status} ${res.statusText} ${txt || ''}`);
      }
      const message = editId ? 'Sucursal se editó correctamente' : 'Sucursal creada correctamente';
      showSuccessModal(message);
      setFormSucursal(initialSucursal);
      setOpenModal(false);
      setEditId(null);
      fetchSucursales();
    } catch (err: any) {
      setError(err.message || 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (sucursal: Sucursal) => {
    setFormSucursal({ ...sucursal });
    setEditId(sucursal.id ?? null);
    setOpenModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Encabezado dinámico */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Gestión de Sucursales</h1>
        <p className="text-gray-600 text-sm mt-3">Administra las sucursales de tu organización, encargados y ubicaciones</p>
      </div>
      
      {/* Mostrar error global si existe */}
      {globalError && (
        <div className="mb-8 p-8 bg-white border border-gray-200 rounded-xl shadow-lg flex items-center justify-center min-h-[400px]">
          {globalError === '404' ? <Error404 /> : <Error500 />}
        </div>
      )}

      {!globalError && (
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Sucursales</h2>
            <p className="text-gray-600 text-sm mt-1">{sucursales.length} sucursales registradas</p>
          </div>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              placeholder="Buscar sucursal..."
              value={searchSucursal}
              onChange={(e) => setSearchSucursal(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />
            <Button className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200" onClick={() => { setOpenModal(true); setEditId(null); setFormSucursal(initialSucursal); }}>
              Crear Sucursal
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto" style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                {/* <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th> */}
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Encargado</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Direccion</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sucursales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-4 text-center text-gray-500">No hay sucursales registradas.</td>
                </tr>
              ) : (
                sucursales
                  .filter(s => 
                    s.nombre.toLowerCase().includes(searchSucursal.toLowerCase()) ||
                    s.encargado?.toLowerCase().includes(searchSucursal.toLowerCase()) ||
                    s.direccion.toLowerCase().includes(searchSucursal.toLowerCase())
                  )
                  .map(s => (
                  <tr key={s.id}>
                    {/* <td className="px-4 py-2 whitespace-nowrap text-sm">
                      <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 font-mono border border-gray-300">
                        {s.id}
                      </span>
                    </td> */}
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{s.nombre}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{s.encargado || '-'}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{s.direccion}</td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm">
                      {s.estado === 1 || s.estado === '1' ? (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#e6f9f1] text-[#11A364] border border-[#11A364]">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="#11A364" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#11A364" /></svg>
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#ffeaea] text-[#d32f2f] border border-[#d32f2f]">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="#d32f2f" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#d32f2f" /></svg>
                          Inactivo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                      <SucursalOptionsMenu onEdit={() => handleEdit(s)} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      )}
      <Dialog open={openModal} onOpenChange={setOpenModal}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle>{editId ? 'Editar Sucursal' : 'Crear Sucursal'}</DialogTitle>
            <DialogDescription>{editId ? 'Modifica los detalles de la sucursal' : 'Crea una nueva sucursal'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
                <input name="nombre" value={formSucursal.nombre} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Encargado *</label>
                <input name="encargado" value={formSucursal.encargado} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Dirección *</label>
                <input name="direccion" value={formSucursal.direccion} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
                <select name="estado" value={formSucursal.estado} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required>
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </select>
              </div>
            </div>
            {error && <div className="text-red-600 text-sm">{error}</div>}
            <div className="flex justify-end gap-2 border-t pt-6 mt-6">
              <button type="button" onClick={() => setOpenModal(false)} className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700">Cancelar</button>
              <button type="submit" disabled={loading} className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]">
                {loading ? 'Guardando...' : (editId ? 'Guardar Cambios' : 'Crear Sucursal')}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de éxito */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>¡Éxito!</DialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </DialogHeader>
          <div className="text-green-600 flex items-center gap-2">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            {successMessage}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { apiClient } from '@/lib/api';
import EquipoForm from './components/equipo-form';

function EquipoOptionsMenu({ onEdit }: { onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="black">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6" />
              </svg>
              Corregir producto
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EquiposPage() {
  const [equipos, setEquipos] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imeiError, setImeiError] = useState('');
  const [editingEquipo, setEditingEquipo] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showRegisterSuccessModal, setShowRegisterSuccessModal] = useState(false);
  const [showCorrectSuccessModal, setShowCorrectSuccessModal] = useState(false);
  const [productos, setProductos] = useState<any[]>([]);

  useEffect(() => {
    fetchEquipos();
  }, []);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await apiClient.request('/producto?page=0&size=1000');
        const data = await res.json();
        setProductos(Array.isArray(data.content) ? data.content : []);
      } catch {
        setProductos([]);
      }
    };
    fetchProductos();
  }, []);

  const fetchEquipos = async () => {
    try {
      setLoading(true);
      const res = await apiClient.request('/equipo/sucursal?page=0&size=100');
      const data = await res.json();
      setEquipos(Array.isArray(data.content) ? data.content : []);
      setError('');
    } catch (err) {
      setError('Error al cargar equipos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Solo permite corregir producto si se está editando
  const triggerRegisterSuccessModal = () => {
    setShowRegisterSuccessModal(true);
    setTimeout(() => setShowRegisterSuccessModal(false), 4000);
  };
  const triggerCorrectSuccessModal = () => {
    setShowCorrectSuccessModal(true);
    setTimeout(() => setShowCorrectSuccessModal(false), 4000);
  };

  const handleSubmit = async (data: any) => {
    setImeiError('');
    try {
      if (editingEquipo && editingEquipo.id) {
        // Solo corregir producto
        const res = await apiClient.request(`/equipo/${editingEquipo.id}/corregir-producto`, {
          method: 'POST',
          body: JSON.stringify({
            nuevoIngresoProductoId: data.nuevoIngresoProductoId,
            motivo: data.motivo || 'Corrección de producto',
          }),
        });
        if (res.ok) {
          await fetchEquipos();
          setOpen(false);
          setEditingEquipo(null);
          triggerCorrectSuccessModal();
        } else {
          setError('Error al corregir el producto del equipo');
        }
      } else {
        // Alta normal
        const res = await apiClient.request('/equipo', {
          method: 'POST',
          body: JSON.stringify(data),
        });
        if (res.ok) {
          await fetchEquipos();
          setOpen(false);
          setEditingEquipo(null);
          triggerRegisterSuccessModal();
        } else {
          const errorData = await res.json();
          if (errorData && errorData.errors && Array.isArray(errorData.errors)) {
            const imeiMsg = errorData.errors.find((msg: string) => msg.includes('imei'));
            if (imeiMsg) {
              setImeiError(imeiMsg);
              return;
            }
          }
          setError('Error al guardar el equipo');
        }
      }
    } catch (err) {
      setError('Error al guardar el equipo');
      console.error(err);
    }
  };

  const handleEdit = (equipo: any) => {
    setEditingEquipo(equipo);
    setOpen(true);
  };

  const filteredEquipos = searchTerm.trim() === ''
    ? equipos
    : equipos.filter(e =>
        (e.nombre?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (e.codigo?.toLowerCase() || '').includes(searchTerm.toLowerCase())
      );

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Equipos</h1>
            <p className="text-gray-500 text-sm mt-3">Administra los equipos del sistema y sus datos principales</p>
          </div>
        </div>
      </div>

      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Equipos</h2>
            <p className="text-gray-600 text-sm mt-1">
              {filteredEquipos.length} equipos registrados
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar equipo..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />

            <Button
              className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
              onClick={() => { setOpen(true); setEditingEquipo(null); }}
              title="Registrar un nuevo equipo en el sistema"
            >
              Registrar Equipo
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando equipos...
          </div>
        ) : error ? (
          <div className="p-8">
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center text-red-700">
                <span className="material-icons mr-2">error</span>
                <span className="font-medium">{error}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IMEI</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripción</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Procedencia</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Batería</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Ingreso</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEquipos.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-4 text-center text-gray-500">
                      {searchTerm ? 'No se encontraron equipos que coincidan con la búsqueda.' : 'No hay equipos registrados.'}
                    </td>
                  </tr>
                ) : (
                  filteredEquipos.map((equipo) => (
                    <tr key={equipo.id}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {
                          productos.find(p => p.id === equipo.producto?.id)?.descripcion ||
                          productos.find(p => p.id === equipo.producto?.id)?.nombre ||
                          equipo.producto?.modelo?.nombre ||
                          equipo.producto?.id ||
                          '-'
                        }
                        {equipo.modelo?.nombre ? ` - ${equipo.modelo.nombre}` : equipo.modeloNombre ? ` - ${equipo.modeloNombre}` : ''}
                        {equipo.color?.nombre ? ` - ${equipo.color.nombre}` : equipo.colorNombre ? ` - ${equipo.colorNombre}` : ''}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{equipo.imei}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{equipo.descripcion}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{equipo.procedencia}</td>

                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {equipo.bateriaCondicion === 'NUEVA' && (
                          <span className="inline-flex items-center gap-1 font-bold text-blue-700">
                            🔵 Nueva
                          </span>
                        )}
                        {equipo.bateriaCondicion === 'EXCELENTE' && (
                          <span className="inline-flex items-center gap-1 font-bold text-green-700">
                            🟢 Excelente
                          </span>
                        )}
                        {equipo.bateriaCondicion === 'BUENA' && (
                          <span className="inline-flex items-center gap-1 font-bold text-yellow-700">
                            🟡 Buena
                          </span>
                        )}
                        {equipo.bateriaCondicion === 'REGULAR' && (
                          <span className="inline-flex items-center gap-1 font-bold text-orange-700">
                            🟠 Regular
                          </span>
                        )}
                        {equipo.bateriaCondicion === 'MALA' && (
                          <span className="inline-flex items-center gap-1 font-bold text-red-700">
                            🔴 Mala
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {equipo.fechaIngreso || '-'}
                      </td>

                      {/* ✅ Punto 2: quitar TRANSFERIDO y DEFECTUOSO y dejar solo 3 estados */}
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {equipo.estado === 'DISPONIBLE' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-700">
                            <span className="material-icons text-green-600" style={{ fontSize: '18px' }}>check</span>
                            DISPONIBLE
                          </span>
                        )}
                        {equipo.estado === 'VENDIDO' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                            <span className="material-icons text-blue-600" style={{ fontSize: '18px' }}>sell</span>
                            VENDIDO
                          </span>
                        )}
                        {equipo.estado === 'NO_VENDIBLE' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                            <span className="material-icons text-red-600" style={{ fontSize: '18px' }}>block</span>
                            NO VENDIBLE
                          </span>
                        )}

                        {['DISPONIBLE', 'VENDIDO', 'NO_VENDIBLE'].indexOf(equipo.estado) === -1 && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700">
                            <span className="material-icons text-gray-400" style={{ fontSize: '18px' }}>help</span>
                            {equipo.estado}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                        <EquipoOptionsMenu onEdit={() => handleEdit(equipo)} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingEquipo(null); }}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>{editingEquipo ? 'Editar Equipo' : 'Crear Equipo'}</DialogTitle>
            <DialogDescription>{editingEquipo ? 'Modifica los detalles del equipo' : 'Registra un nuevo equipo en el sistema'}</DialogDescription>
          </DialogHeader>

          {imeiError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm font-semibold">
              {imeiError}
            </div>
          )}

          <EquipoForm
            onSubmit={handleSubmit}
            onCancel={() => { setOpen(false); setEditingEquipo(null); setImeiError(''); }}
            defaultValues={editingEquipo}
            onlyCorregirProducto={!!editingEquipo}
          />
        </DialogContent>
      </Dialog>

      {/* Modal de éxito al registrar equipo */}
      <Dialog open={showRegisterSuccessModal} onOpenChange={setShowRegisterSuccessModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>¡Éxito!</DialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </DialogHeader>
          <div className="text-green-600 flex items-center gap-2 mt-4">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span style={{ fontWeight: 500 }}>Equipo creado correctamente</span>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de éxito al corregir equipo */}
      <Dialog open={showCorrectSuccessModal} onOpenChange={setShowCorrectSuccessModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>¡Éxito!</DialogTitle>
          </DialogHeader>
          <div className="text-green-600 flex items-center gap-2">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            Equipo corregido correctamente
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useEffect, useState, useRef } from 'react';
// Menú de opciones para cada modelo (igual que en categorías)
function ModeloOptionsMenu({ onEdit }: { onEdit: () => void }) {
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
import { Dialog as SuccessDialog, DialogContent as SuccessDialogContent, DialogHeader as SuccessDialogHeader, DialogTitle as SuccessDialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { apiClient } from '@/lib/api';
import { ModeloForm } from './components/modelo-form';

export function ModelosPage() {
  const [modelos, setModelos] = useState<any[]>([]);
  const [marcas, setMarcas] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingModelo, setEditingModelo] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  // Modal de éxito
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Modal de éxito con cierre automático
  const showSuccessModal = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  useEffect(() => {
    fetchModelos();
    fetchMarcas();
    fetchCategorias();
    // eslint-disable-next-line
  }, []);

  const fetchModelos = async () => {
    try {
      setLoading(true);
      const res = await apiClient.request('/modelo?page=0&size=100');
      const data = await res.json();
      setModelos(data.content || data);
      setError('');
    } catch (err) {
      setError('Error al cargar modelos');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMarcas = async () => {
    try {
      const res = await apiClient.request('/marca?page=0&size=100');
      const data = await res.json();
      setMarcas(data.content || data);
    } catch (err) {
      console.error('Error al cargar marcas:', err);
    }
  };

  const fetchCategorias = async () => {
    try {
      const res = await apiClient.request('/categoria?page=0&size=100');
      const data = await res.json();
      setCategorias(data.content || data);
    } catch (err) {
      console.error('Error al cargar categorías:', err);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      const url = editingModelo ? `/modelo/${editingModelo.id}` : '/modelo';
      const method = editingModelo ? 'PUT' : 'POST';
      const res = await apiClient.request(url, {
        method,
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await fetchModelos();
        setOpen(false);
        setEditingModelo(null);
        showSuccessModal(editingModelo ? 'Modelo se editó correctamente' : 'Modelo creado correctamente');
      } else {
        setError('Error al guardar el modelo');
      }
    } catch (err) {
      setError('Error al guardar el modelo');
      console.error(err);
    }
  };

  const handleEdit = (modelo: any) => {
    setEditingModelo(modelo);
    setOpen(true);
  };

  const filteredModelos = modelos.filter(m =>
    m.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.marca?.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.categoria?.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Modelos</h1>
            <p className="text-gray-500 text-sm mt-3">Administra los modelos de productos y servicios con sus marcas y categorías</p>
          </div>
        </div>
      </div>

      {/* Lista de Modelos */}
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Modelos</h2>
            <p className="text-gray-600 text-sm mt-1">
              {filteredModelos.length} modelos registrados
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar modelo..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />
            <Button
              className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
              onClick={() => { setOpen(true); setEditingModelo(null); }}
              title="Registra un nuevo modelo en el sistema"
            >
              Registrar Modelo
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando modelos...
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
                  {/* <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th> */}
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marca</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredModelos.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-4 text-center text-gray-500">
                      {searchTerm ? 'No se encontraron modelos que coincidan con la búsqueda.' : 'No hay modelos registrados.'}
                    </td>
                  </tr>
                ) : (
                  filteredModelos.map((modelo) => (
                    <tr key={modelo.id}>
                      {/* <td className="px-4 py-2 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 font-mono border border-gray-300">
                          {modelo.id}
                        </span>
                      </td> */}
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{modelo.nombre}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{modelo.marca?.nombre || '-'}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{modelo.categoria?.nombre || '-'}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {modelo.estado === 1 || modelo.estado === '1' ? (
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
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                        <ModeloOptionsMenu onEdit={() => handleEdit(modelo)} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal de creación/edición de modelo */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingModelo(null); }}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle>{editingModelo ? 'Editar Modelo' : 'Crear Modelo'}</DialogTitle>
            <DialogDescription>{editingModelo ? 'Modifica los detalles del modelo' : 'Registra un nuevo modelo en el sistema'}</DialogDescription>
          </DialogHeader>
          <ModeloForm
            onSubmit={handleSubmit}
            onCancel={() => { setOpen(false); setEditingModelo(null); }}
            defaultValues={editingModelo}
            marcas={marcas}
            categorias={categorias}
          />
        </DialogContent>
      </Dialog>
      {/* Modal de éxito */}
      <SuccessDialog open={showSuccess} onOpenChange={setShowSuccess}>
        <SuccessDialogContent className="max-w-md">
          <SuccessDialogHeader>
            <SuccessDialogTitle>¡Éxito!</SuccessDialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </SuccessDialogHeader>
          <div className="text-green-600 flex items-center gap-2">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span style={{fontWeight: 500}}>{successMessage}</span>
          </div>
        </SuccessDialogContent>
      </SuccessDialog>
    </div>
  );
}

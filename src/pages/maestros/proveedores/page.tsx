import { useEffect, useState, useRef } from 'react';
import { Dialog as SuccessDialog, DialogContent as SuccessDialogContent, DialogHeader as SuccessDialogHeader, DialogTitle as SuccessDialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { apiClient } from '@/lib/api';
import { ProveedorForm } from './components/proveedor-form';

// Componente ProveedorOptionsMenu extraído fuera del componente principal
function ProveedorOptionsMenu({ onEdit }: { onEdit: () => void }) {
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

export function ProveedoresPage() {
  const [proveedores, setProveedores] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProveedor, setEditingProveedor] = useState<any>(null);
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
    fetchProveedores();
  }, []);

  const fetchProveedores = async () => {
    try {
      setLoading(true);
      const res = await apiClient.request('/proveedor?page=0&size=100');
      const data = await res.json();
      setProveedores(data.content || data);
      setError('');
    } catch (err) {
      setError('Error al cargar proveedores');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      const url = editingProveedor && editingProveedor.id ? `/proveedor/${editingProveedor.id}` : '/proveedor';
      const method = editingProveedor ? 'PUT' : 'POST';
      const res = await apiClient.request(url, {
        method,
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await fetchProveedores();
        setOpen(false);
        setEditingProveedor(null);
        showSuccessModal(editingProveedor ? 'Proveedor se editó correctamente' : 'Proveedor creado correctamente');
      } else {
        setError('Error al guardar el proveedor');
      }
    } catch (err) {
      setError('Error al guardar el proveedor');
      console.error(err);
    }
  };

  const handleEdit = (proveedor: any) => {
    // Backend devuelve el ID en ProveedorResponseDTO
    // Establecer estado por defecto a 1 (Activo) ya que el backend no lo devuelve
    setEditingProveedor({ ...proveedor, estado: proveedor.estado ?? 1 });
    setOpen(true);
  };

  const filteredProveedores = proveedores.filter(p =>
    p.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.ruc?.includes(searchTerm) ||
    p.razonSocial?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Proveedores</h1>
            <p className="text-gray-500 text-sm mt-3">Administra los proveedores del sistema, sus datos de contacto y estado</p>
          </div>
        </div>
      </div>

      {/* Lista de Proveedores */}
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Proveedores</h2>
            <p className="text-gray-600 text-sm mt-1">
              {filteredProveedores.length} proveedores registrados
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar proveedor..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />
            <Button
              className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
              onClick={() => { setOpen(true); setEditingProveedor(null); }}
              title="Registra un nuevo proveedor en el sistema"
            >
              Registrar Proveedor
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando proveedores...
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
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">RUC</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Razon Social</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefono</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProveedores.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-4 text-center text-gray-500">
                      {searchTerm ? 'No se encontraron proveedores que coincidan con la búsqueda.' : 'No hay proveedores registrados.'}
                    </td>
                  </tr>
                ) : (
                  filteredProveedores.map((proveedor) => (
                    <tr key={proveedor.id}>
                      {/* <td className="px-4 py-2 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 font-mono border border-gray-300">
                          {proveedor.id}
                        </span>
                      </td> */}
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{proveedor.nombre}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{proveedor.ruc}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{proveedor.razonSocial}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{proveedor.telefono}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{proveedor.email}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                        <ProveedorOptionsMenu
                          onEdit={() => handleEdit(proveedor)}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal de creación/edición de proveedor */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingProveedor(null); }}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>{editingProveedor ? 'Editar Proveedor' : 'Crear Proveedor'}</DialogTitle>
            <DialogDescription>{editingProveedor ? 'Modifica los detalles del proveedor' : 'Registra un nuevo proveedor en el sistema'}</DialogDescription>
          </DialogHeader>
          <ProveedorForm
            onSubmit={handleSubmit}
            onCancel={() => { setOpen(false); setEditingProveedor(null); }}
            defaultValues={editingProveedor}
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

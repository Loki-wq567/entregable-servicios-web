import { useEffect, useState, useRef } from 'react';
// Componente CompraOptionsMenu igual al de proveedores, pero con "Anular compra"
function CompraOptionsMenu({ compraId, onAnular }: { compraId: number, onAnular: (id: number) => void }) {
    // Función para ver detalles
    const handleVerDetalles = () => {
      setOpen(false);
      if (typeof (window as any).fetchCompraDetalle === 'function') {
        (window as any).fetchCompraDetalle(compraId);
      }
    };

    // Función para mostrar el modal de confirmación
    const handleAnularClick = () => {
      setOpen(false);
      setShowConfirm(true);
    };

    // Función para cancelar el modal de confirmación
    const handleCancelAnular = () => {
      setShowConfirm(false);
    };

    // Función para confirmar la anulación
    const handleConfirmAnular = async () => {
      setShowConfirm(false);
      await onAnular(compraId);
    };
  const [open, setOpen] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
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
    <>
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
                className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-blue-600 hover:bg-blue-100 hover:text-blue-900"
                onClick={handleVerDetalles}
              >
                {/* Ícono de ver detalles */}
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Ver detalles
              </button>
              <button
                className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-red-600 hover:bg-red-100 hover:text-red-900"
                onClick={handleAnularClick}
              >
                {/* Ícono de cancelar/anular */}
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Anular compra
              </button>
            </div>
          </div>
        )}
      </div>
      {/* Modal de confirmación para anular compra, renderizado fuera del menú para abrirse de inmediato */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="max-w-sm w-full">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Confirmar anulación
            </DialogTitle>
            <DialogDescription className="mt-2 text-gray-700">
              ¿Estás seguro que deseas anular esta compra? Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3 mt-6">
            <button
              className="px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
              onClick={handleCancelAnular}
              type="button"
            >
              Cancelar
            </button>
            <button
              className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700 shadow"
              onClick={handleConfirmAnular}
              type="button"
            >
              Sí, anular
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
import { Button } from '@/components/ui/button';
// Si no tienes estos paquetes, usa un menú simple y un icono SVG
// import { Menu } from '@headlessui/react';
// import { DotsVerticalIcon } from '@heroicons/react/solid';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Dialog as SuccessDialog, DialogContent as SuccessDialogContent, DialogHeader as SuccessDialogHeader, DialogTitle as SuccessDialogTitle } from '@/components/ui/dialog';
import { apiClient } from '@/lib/api';
import { CompraForm } from './components/compra-form';

// Componente principal de la página de compras
export function ComprasPage() {
  const [compras, setCompras] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingCompra, setEditingCompra] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [detalleCompra, setDetalleCompra] = useState<any>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showRegisterSuccess, setShowRegisterSuccess] = useState(false);
  const [registerSuccessMsg, setRegisterSuccessMsg] = useState('');

  // Modal de éxito con cierre automático solo para registro
  const showRegisterSuccessModal = (msg: string) => {
    setRegisterSuccessMsg(msg);
    setShowRegisterSuccess(true);
    setTimeout(() => setShowRegisterSuccess(false), 4000);
  };

  // Función para obtener los detalles completos de una compra
  const fetchCompraDetalle = async (id: number) => {
    try {
      const res = await apiClient.request(`/compras/${id}`);
      const data = await res.json();
      setDetalleCompra({ compra: data, detalles: data.detalles || [] });
    } catch (err) {
      setDetalleCompra(null);
    }
  };

  // Exponer la función para el menú hamburguesa
  useEffect(() => {
    (window as any).fetchCompraDetalle = fetchCompraDetalle;
    return () => {
      delete (window as any).fetchCompraDetalle;
    };
  }, [fetchCompraDetalle]);

  useEffect(() => {
    fetchCompras();
  }, []);

  const fetchCompras = async () => {
    try {
      setLoading(true);
      // Corregir URL sin punto y coma
      const res = await apiClient.request('/compras/user/sucursal?page=0&size=100');
      const data = await res.json();
      setCompras(data.content || data);
      console.log('Compras recibidas del backend:', data.content || data);
      setError('');
    } catch (err) {
      setError('Error al cargar compras');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      const url = editingCompra && editingCompra.id ? `/compras/${editingCompra.id}` : '/compras';
      const method = editingCompra ? 'PUT' : 'POST';
      const res = await apiClient.request(url, {
        method,
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await fetchCompras();
        setOpen(false);
        setEditingCompra(null);
        if (!editingCompra) {
          showRegisterSuccessModal('Compra registrada correctamente');
        }
      } else {
        setError('Error al guardar la compra');
      }
    } catch (err) {
      setError('Error al guardar la compra');
      console.error(err);
    }
  };

  // Asegura que compras sea un array antes de filtrar
  const comprasArray = Array.isArray(compras) ? compras : [];
  // Mostrar solo compras con estado REGISTRADA
  const filteredCompras = comprasArray
    .filter(c => c.estado && String(c.estado).toUpperCase() === 'REGISTRADA')
    .filter(c =>
      c.proveedor?.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.numeroDocumento?.includes(searchTerm) ||
      c.estado?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Encabezado */}
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Compras</h1>
            <p className="text-gray-500 text-sm mt-3">Administra las compras realizadas, sus detalles y estado</p>
          </div>
        </div>
      </div>

      {/* Lista de Compras */}
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Compras</h2>
            <p className="text-gray-600 text-sm mt-1">
              {filteredCompras.length} compras registradas
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar compra..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />
            <Button
              className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
              onClick={() => { setOpen(true); setEditingCompra(null); }}
              title="Registrar una nueva compra"
            >
              Registrar Compra
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando compras...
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
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Proveedor</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">SubTotal</th>
                  <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Impuestos</th>
                   <th className="px-1 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                   <th className="px-1 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha de compra</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCompras.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-4 text-center text-gray-500">
                      {searchTerm ? 'No se encontraron compras que coincidan con la búsqueda.' : 'No hay compras registradas.'}
                    </td>
                  </tr>
                ) : (
                  filteredCompras.map((compra) => {
                    return (
                      <tr key={compra.id} data-id={compra.id}>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{compra.codigo}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{compra.proveedor?.nombre}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 text-center">{compra.subTotal}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 text-center">{compra.impuestos}</td>
                         <td className="px-1 py-2 whitespace-nowrap text-sm text-gray-900">{compra.total}</td>
                         <td className="px-1 py-2 whitespace-nowrap text-sm text-gray-900 text-center">{compra.fechaCompra || '-'}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                          <CompraOptionsMenu compraId={compra.id} onAnular={async (id) => {
                            await apiClient.request(`/compras/${id}/anular`, { method: 'POST' });
                            await fetchCompras();
                            setShowSuccessModal(true);
                          }} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal de creación/edición de compra */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditingCompra(null); }}>
        <DialogContent className="max-w-3xl w-full">
          <DialogHeader>
            <DialogTitle>{editingCompra ? 'Editar Compra' : 'Crear Compra'}</DialogTitle>
            <DialogDescription>{editingCompra ? 'Modifica los detalles de la compra' : 'Registra una nueva compra en el sistema'}</DialogDescription>
          </DialogHeader>
          <CompraForm
            onSubmit={handleSubmit}
            onCancel={() => { setOpen(false); setEditingCompra(null); }}
            defaultValues={editingCompra}
            hideDetalles={true}
          />
        </DialogContent>
      </Dialog>

      {/* Modal de detalles de compra */}
      <Dialog open={!!detalleCompra} onOpenChange={v => { if (!v) setDetalleCompra(null); }}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>
              <div className="flex items-center gap-2">
                <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2a4 4 0 014-4h4m0 0V7a2 2 0 00-2-2h-4a2 2 0 00-2 2v4m6 0l-2 2m0 0l-2-2" /></svg>
                Detalles de la Compra
              </div>
            </DialogTitle>
            <DialogDescription className="text-gray-600">Resumen y productos adquiridos</DialogDescription>
          </DialogHeader>
          {detalleCompra && (
            <div className="space-y-8">
              {/* Info general */}
              <section className="bg-white rounded-lg border border-gray-100 shadow-sm p-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col md:flex-row md:items-center md:col-span-2 gap-4">
                    <div className="flex-1">
                      <div className="text-xs text-gray-500 font-medium mb-1 flex items-center gap-1">
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        Proveedor
                      </div>
                      <div className="font-semibold text-gray-800 text-base">{detalleCompra.compra.proveedor?.nombre || detalleCompra.compra.proveedorId}</div>
                    </div>
                    <div className="flex-1">
                      <div className="text-xs text-gray-500 font-medium mb-1 flex items-center gap-1 justify-end">
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        Fecha de compra
                      </div>
                      <div className="font-semibold text-gray-800 text-base text-right">
                        {detalleCompra.compra.fechaCompra || '-'}
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <div className="text-xs text-gray-500 font-medium mb-1 flex items-center gap-1">
                      <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V13a6 6 0 10-12 0v1.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                      Observación
                    </div>
                    <div className="text-gray-700 text-sm bg-gray-50 rounded px-2 py-1 border border-gray-100">
                      {detalleCompra.compra.observacion || <span className='italic text-gray-400'>Sin observación</span>}
                    </div>
                  </div>
                </div>
              </section>
              {/* Tabla de productos */}
              <section className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-green-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-bold text-green-700 uppercase tracking-wider">Producto</th>
                      <th className="px-4 py-2 text-center text-xs font-bold text-green-700 uppercase tracking-wider">Cantidad</th>
                      <th className="px-4 py-2 text-right text-xs font-bold text-green-700 uppercase tracking-wider">Precio Unitario</th>
                      <th className="px-4 py-2 text-right text-xs font-bold text-green-700 uppercase tracking-wider">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {detalleCompra.detalles.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center text-gray-400 py-6">No hay productos registrados en esta compra.</td>
                      </tr>
                    ) : (
                      detalleCompra.detalles.map((d: any, idx: number) => (
                        <tr key={d.id || idx}>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{d.producto?.nombre || d.producto?.descripcion || d.productoId}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-700 text-center">{d.cantidad}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-700 text-right">S/ {Number(d.precioUnitario).toFixed(2)}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-semibold text-right">S/ {Number((d.subTotal ?? d.cantidad * d.precioUnitario)).toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </section>
              {/* Totales */}
              <section className="flex flex-col md:flex-row md:justify-end gap-2 md:gap-6 mt-2 bg-green-50 rounded-lg p-4 border border-green-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-700 font-semibold">SubTotal:</span>
                  <span className="font-semibold text-gray-800">S/ {Number(detalleCompra.compra.subTotal).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-700 font-semibold">Impuestos:</span>
                  <span className="font-semibold text-gray-800">S/ {Number(detalleCompra.compra.impuestos).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-green-700 font-semibold">Total:</span>
                  <span className="font-bold text-green-700 text-lg">S/ {Number(detalleCompra.compra.total).toFixed(2)}</span>
                </div>
              </section>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Modal de éxito al anular compra */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-sm w-full">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Compra anulada correctamente
            </DialogTitle>
            <DialogDescription className="mt-2 text-gray-700">
              La compra fue anulada exitosamente.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end mt-6">
            <button
              className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700 shadow"
              onClick={() => setShowSuccessModal(false)}
              type="button"
            >
              Cerrar
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Modal de éxito al registrar compra */}
      <SuccessDialog open={showRegisterSuccess} onOpenChange={setShowRegisterSuccess}>
        <SuccessDialogContent className="max-w-md">
          <SuccessDialogHeader>
            <SuccessDialogTitle>¡Éxito!</SuccessDialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </SuccessDialogHeader>
          <div className="text-green-600 flex items-center gap-2 mt-1">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span style={{fontWeight: 500}}>{registerSuccessMsg}</span>
          </div>
        </SuccessDialogContent>
      </SuccessDialog>
    </div>
  );
}

export default ComprasPage;

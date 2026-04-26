import { useEffect, useState, useRef } from 'react';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import LoteForm from './components/lote-form';

export default function LotesPage() {
  const [lotes, setLotes] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loteToAnular, setLoteToAnular] = useState<number|null>(null);

  useEffect(() => {
    fetchLotes();
  }, []);

  const fetchLotes = async () => {
    try {
      setLoading(true);
      const res = await apiClient.request('/lote/user/sucursal');
      const data = await res.json();
      setLotes(data.content || data);
      setError('');
    } catch (err) {
      setError('Error al cargar lotes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      const res = await apiClient.request('/lote', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (res.ok) {
        await fetchLotes();
        setOpen(false);
        setShowSuccessModal(true);
        setTimeout(() => setShowSuccessModal(false), 2200);
      } else {
        setError('Error al guardar el lote');
      }
    } catch (err) {
      setError('Error al guardar el lote');
    }
  };

  // Eliminada función de edición, solo se permite crear

  const lotesArray = Array.isArray(lotes) ? lotes : [];
  const filteredLotes = lotesArray
    .filter((l: any) => l.estado !== 'ANULADO')
    .filter((l: any) =>
      l.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.compra?.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.sucursal?.nombre?.toLowerCase().includes(searchTerm.toLowerCase())
    );

  function LoteOptionsMenu({ loteId }: { loteId: number }) {
    const [openMenu, setOpenMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
          setOpenMenu(false);
        }
      }
      if (openMenu) {
        document.addEventListener('mousedown', handleClickOutside);
      } else {
        document.removeEventListener('mousedown', handleClickOutside);
      }
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, [openMenu]);
    return (
      <div className="relative inline-block" ref={menuRef}>
        <button
          className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
          onClick={() => setOpenMenu((v) => !v)}
          title="Opciones"
          aria-label="Opciones"
          type="button"
          style={{ zIndex: 51 }}
        >
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        {openMenu && (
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
                className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-red-600 hover:bg-red-100 hover:text-red-900"
                onClick={() => {
                  setOpenMenu(false);
                  setLoteToAnular(loteId);
                  setShowConfirmModal(true);
                }}
              >
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Anular lote
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Lotes</h1>
            <p className="text-gray-500 text-sm mt-3">Administra los lotes y su relación con compras y sucursales</p>
          </div>
        </div>
      </div>
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="mb-4 md:mb-0">
            <h2 className="text-xl font-bold text-gray-900">Lista de Lotes</h2>
            <p className="text-gray-600 text-sm mt-1">
              {filteredLotes.length} lotes registrados
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar lote..."
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
            />
              <Button
                className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
                onClick={() => setOpen(true)}
                title="Registrar un nuevo lote"
              >
                Registrar Lote
              </Button>
          </div>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-500">
            Cargando lotes...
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
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Compra</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sucursal</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Ingreso</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Observación</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLotes.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-4 text-center text-gray-500">
                      {searchTerm ? 'No se encontraron lotes que coincidan con la búsqueda.' : 'No hay lotes registrados.'}
                    </td>
                  </tr>
                ) : (
                  filteredLotes.map((lote) => (
                    <tr key={lote.id}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{lote.codigo}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{lote.compra?.codigo || lote.compra?.numeroDocumento || lote.compra?.id}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{lote.sucursal?.nombre || '-'}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{lote.fechaIngreso || '-'}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{lote.observacion}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {lote.estado === 'REGISTRADO' ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-300">Registrado</span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-500 text-white border border-red-600">Anulado</span>
                        )}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                        <LoteOptionsMenu loteId={lote.id} />
                            {/* Modal de confirmación para anular lote */}
                            <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
                              <DialogContent className="max-w-sm w-full">
                                <DialogHeader>
                                  <DialogTitle className="flex items-center gap-2 text-red-600">
                                    <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                    Confirmar anulación
                                  </DialogTitle>
                                  <DialogDescription className="mt-2 text-gray-700">
                                    ¿Estás seguro que deseas anular este lote? Esta acción no se puede deshacer.
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="flex justify-end gap-3 mt-6">
                                  <button
                                    className="px-4 py-2 rounded bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    onClick={() => setShowConfirmModal(false)}
                                    type="button"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    className="px-4 py-2 rounded bg-red-600 text-white font-semibold hover:bg-red-700 shadow"
                                    onClick={async () => {
                                      setShowConfirmModal(false);
                                      if (loteToAnular) {
                                        try {
                                          const res = await apiClient.request(`/lote/anular/${loteToAnular}`, { method: 'POST' });
                                          if (res.ok) {
                                            await fetchLotes();
                                            setShowSuccessModal(true);
                                            setTimeout(() => setShowSuccessModal(false), 2200);
                                          } else {
                                            setError('Error al anular el lote');
                                          }
                                        } catch {
                                          setError('Error al anular el lote');
                                        }
                                        setLoteToAnular(null);
                                      }
                                    }}
                                    type="button"
                                  >
                                    Sí, anular
                                  </button>
                                </div>
                              </DialogContent>
                            </Dialog>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>Crear Lote</DialogTitle>
            <DialogDescription>Registra un nuevo lote en el sistema</DialogDescription>
          </DialogHeader>
          <LoteForm
            onSubmit={handleSubmit}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
      {/* Modal de éxito al registrar lote */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle>¡Éxito!</DialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </DialogHeader>
          <div className="text-green-600 flex items-center gap-2 mt-1">
            <svg width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span style={{fontWeight: 500}}>Lote registrado correctamente</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

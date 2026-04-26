import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import IngresoProductoForm from './components/ingreso-form';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader } from '@/components/ui/dialog';

export default function IngresosProductoPage() {
    const [productos, setProductos] = useState<any[]>([]);
    const [lotes, setLotes] = useState<any[]>([]);
  const [ingresos, setIngresos] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const fetchIngresos = async () => {
  setLoading(true);
  setError('');
  try {
    const lotesRes = await apiClient.request('/lote/user/sucursal');
    const lotesData = await lotesRes.json();
    const lotesArr = Array.isArray(lotesData.content) ? lotesData.content : [];
    setLotes(lotesArr);
    if (lotesArr.length === 0) {
      setIngresos([]);
      setLoading(false);
      return;
    }
    // Obtener ingresos de todos los lotes
    const ingresosArr = [];
    for (const lote of lotesArr) {
      const res = await apiClient.request(`/ingreso-producto/lote?loteId=${lote.id}&size=1000`);
      const data = await res.json();
      if (Array.isArray(data.content)) {
        ingresosArr.push(...data.content);
      }
    }
    setIngresos(ingresosArr);
  } catch (err) {
    setError('Error al cargar ingresos de producto');
    setIngresos([]);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    // Solo lógica de efectos aquí
    fetchIngresos();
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

  // Filtro de búsqueda por producto o lote
  const filteredIngresos = ingresos.filter((ing: any) => {
    const producto = ing.producto?.nombre?.toLowerCase() || '';
    const lote = (ing.loteId ? String(ing.loteId) : '');
    return producto.includes(searchTerm.toLowerCase()) || lote.includes(searchTerm);
  });

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Ingresos de Producto</h1>
        <p className="text-gray-500 text-sm mb-4">Registra y consulta los ingresos de productos al inventario.</p>
      </div>
      <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
        <div className="bg-gray-50 border-b p-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Lista de Ingresos de Producto</h2>
              <p className="text-gray-600 text-sm mt-1">{filteredIngresos.length} ingresos registrados</p>
            </div>
            <div className="flex flex-col md:flex-row gap-3 md:items-center mt-4 md:mt-0">
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar por producto o lote..."
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm w-full md:w-80"
              />
              <Button className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200" onClick={() => setOpen(true)}>
                Registrar Ingreso
              </Button>
            </div>
          </div>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando ingresos...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">{error}</div>
        ) : (
          <div className="overflow-x-auto" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lote</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cantidad Ingresada</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Serializada</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pendiente</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha Ingreso</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredIngresos.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-4 text-center text-gray-500">No hay ingresos registrados.</td>
                  </tr>
                ) : (
                  filteredIngresos.map((ing: any) => (
                    <tr key={ing.id}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {
                          lotes.find((l: any) => l.id === ing.loteId)?.codigo ||
                          lotes.find((l: any) => l.id === ing.loteId)?.nombre ||
                          ing.loteId ||
                          '-'
                        }
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {
                          productos.find((p: any) => p.id === ing.producto?.id)?.descripcion ||
                          ing.producto?.nombre ||
                          ing.producto?.id ||
                          '-'
                        }
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">{ing.cantidadIngresada}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">{ing.cantidadSerializada}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">{ing.cantidadPendiente}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {ing.estado === 'COMPLETADO' ? (
                          <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-green-100 text-green-800">Completado</span>
                        ) : ing.estado === 'PENDIENTE' ? (
                          <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-yellow-100 text-yellow-800">Pendiente</span>
                        ) : (
                          <span className="inline-block px-2 py-1 text-xs font-semibold rounded bg-gray-100 text-gray-800">{ing.estado ?? '-'}</span>
                        )}
                      </td>
                       <td className="px-4 py-2 whitespace-nowrap text-sm">{ing.fechaIngreso || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Dialog open={open} onOpenChange={v => { setOpen(v); if (!v) fetchIngresos(); }}>
        <DialogContent className="max-w-2xl w-full">
          <DialogTitle>Registrar Ingreso de Producto</DialogTitle>
          <div style={{marginTop: '8px'}}>
            <DialogDescription>Completa los datos para registrar un nuevo ingreso.</DialogDescription>
          </div>
          <IngresoProductoForm onSubmit={() => {
            setOpen(false);
            fetchIngresos();
            setShowSuccessModal(true);
            setTimeout(() => setShowSuccessModal(false), 2200);
          }} />
        </DialogContent>
      </Dialog>
      {/* Modal de éxito al registrar ingreso de producto */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle>¡Éxito!</DialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </DialogHeader>
          <div className="text-green-600 flex items-center gap-2 mt-4">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span style={{fontWeight: 500}}>Ingreso registrado correctamente</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

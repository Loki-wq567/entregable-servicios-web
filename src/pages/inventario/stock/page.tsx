import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';

const TABS = [
  { key: 'disponibles', label: 'Disponibles', color: 'bg-[#11A364]' },
  { key: 'vendidos', label: 'Vendidos', color: 'bg-blue-600' },
  { key: 'pendientes', label: 'Pendientes', color: 'bg-yellow-500' },
  { key: 'no-vendibles', label: 'No Vendibles', color: 'bg-gray-500' },
];

export default function StockPage() {
  const [tab, setTab] = useState('disponibles');
  const [sucursal, setSucursal] = useState('');
  const [sucursales, setSucursales] = useState([]);
  const [search, setSearch] = useState('');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    // Cargar sucursales reales desde el backend
    const fetchSucursales = async () => {
      try {
        const res = await apiClient.request('/sucursal');
        const data = await res.json();
        const sucursalesArr = Array.isArray(data) ? data : data.content || [];
        setSucursales(sucursalesArr);
        // No seleccionar por defecto, dejar vacío
      } catch {
        setSucursales([]);
      }
    };
    fetchSucursales();
  }, []);

  useEffect(() => {
    // Solo buscar stock si la sucursal está seleccionada
    if (!sucursal) {
      setData([]);
      setTotalPages(1);
      return;
    }
    fetchStock();
    // eslint-disable-next-line
  }, [tab, sucursal, page]);

  const fetchStock = async () => {
    setLoading(true);
    let url = '';
    if (tab === 'disponibles') {
      url = `/equipo/stock?estado=DISPONIBLE&page=${page - 1}&size=10`;
    } else if (tab === 'vendidos') {
      url = `/equipo/stock/vendidos/${sucursal}?page=${page - 1}&size=10`;
    } else if (tab === 'pendientes') {
      url = `/ingreso-producto/stock/pendientes/${sucursal}?page=${page - 1}&size=10`;
    } else if (tab === 'no-vendibles') {
      url = `/equipo/stock/no-vendible/${sucursal}?page=${page - 1}&size=10`;
    }
    if (!url) {
      setData([]);
      setTotalPages(1);
      setLoading(false);
      return;
    }
    try {
      const res = await apiClient.request(url);
      const json = await res.json();
      setData(json.content || []);
      setTotalPages(json.totalPages || 1);
    } finally {
      setLoading(false);
    }
  };


  // Descripciones por tab
  const TAB_DESCRIPTIONS: Record<string, string> = {
          disponibles: 'Consulta el stock disponible por producto en todas las sucursales.',
          vendidos: 'Consulta los productos vendidos por sucursal.',
          pendientes: 'Consulta los ingresos pendientes de productos por sucursal.',
          'no-vendibles': 'Consulta los productos marcados como no vendibles por sucursal.'
        };
        
        return (
          <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
            {/* Header principal igual que Gestión de Usuarios */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 leading-tight">Stock</h1>
              <p className="text-gray-600 text-base mt-2">Consulta el stock disponible, vendido, pendiente y no vendible por producto.</p>
            </div>
            {/* Tabs solo */}
            <div className="flex gap-2 mb-6">
              {TABS.map(t => {
                // Color de borde según tab
                let borderColor = '';
                if (t.key === 'disponibles') borderColor = 'border-[#11A364]';
                else if (t.key === 'vendidos') borderColor = 'border-blue-600';
                else if (t.key === 'pendientes') borderColor = 'border-yellow-500';
                else if (t.key === 'no-vendibles') borderColor = 'border-gray-500';
                return (
                  <button
                    key={t.key}
                    className={`px-5 py-2 rounded-t-lg font-semibold focus:outline-none transition-all
                      ${tab === t.key
                        ? `${t.color} text-white shadow-lg`
                        : `bg-white text-gray-700 border ${borderColor} hover:bg-gray-50`}
                    `}
                    onClick={() => { setTab(t.key); setPage(1); }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
        
            {/* Tabla y header/filtros dentro del Card */}
            <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
              <div className="bg-gray-50 border-b p-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">{TABS.find(t => t.key === tab)?.label || 'Stock'}</h2>
                  <p className="text-gray-600 text-sm">{TAB_DESCRIPTIONS[tab]}</p>
                </div>
                <div className="flex flex-col md:flex-row gap-3 items-center mt-2 md:mt-0 w-full md:w-auto md:justify-end">
                  <div className="w-full md:w-auto md:min-w-[220px] flex-shrink-0">
                    <select
                      className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm w-full"
                      value={sucursal}
                      onChange={e => { setSucursal(e.target.value); setPage(1); }}
                    >
                      <option value="">Filtrar por sucursal</option>
                      {sucursales.map((s: any) => (
                        <option key={s.id} value={s.id}>{s.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Buscar producto..."
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                    disabled={sucursal === ''}
                  />
                </div>
              </div>
              <div className="overflow-x-auto" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table className="min-w-full divide-y divide-gray-200 text-sm table-fixed">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-2 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap w-[70%]">Producto</th>
                      <th className="px-2 py-2 text-left font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap w-[30%]">Stock Disponible</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                      <tr><td colSpan={2} className="px-2 py-8 text-center text-gray-500">Cargando...</td></tr>
                    ) : !sucursal ? (
                      <tr><td colSpan={2} className="px-2 py-8 text-center text-gray-500">Seleccione una sucursal para ver los datos.</td></tr>
                    ) : data.length === 0 ? (
                      <tr><td colSpan={2} className="px-2 py-8 text-center text-gray-500">No hay productos.</td></tr>
                    ) : (
                      data.map((item: any, idx: number) => (
                        <tr key={idx}>
                          <td className="px-2 py-2 whitespace-nowrap text-gray-900">{item.productoNombre || item.producto || '-'}</td>
                          <td className="px-2 py-2 whitespace-nowrap text-gray-900">{item.stock ?? item.cantidad ?? '-'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
            {/* Paginación */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Mostrando {data.length > 0 ? ((page - 1) * 10 + 1) : 0} a {((page - 1) * 10) + data.length} de {data.length} productos</span>
              <div className="flex gap-1">
                <Button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 rounded bg-white border border-black text-black">&lt;</Button>
                {[...Array(totalPages)].map((_, i) => (
                  <Button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={
                      page === i + 1
                        ? 'px-3 py-1 rounded bg-[#11A364] text-white border border-[#11A364]'
                        : 'px-3 py-1 rounded bg-white text-black border border-black'
                    }
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1 rounded bg-white border border-black text-black">&gt;</Button>
              </div>
            </div>
          </div>
  );
}

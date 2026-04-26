import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api';


interface CompraFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  defaultValues?: any;
  hideDetalles?: boolean;
}



export function CompraForm({ onSubmit, onCancel, defaultValues }: CompraFormProps) {
  // Estado para productos disponibles
  const [productos, setProductos] = useState<any[]>([]);
  const [productoId, setProductoId] = useState('');
    const [cantidad, setCantidad] = useState('');
  const [precioUnitario, setPrecioUnitario] = useState('');
  const [errorDetalle, setErrorDetalle] = useState('');

  useEffect(() => {
    apiClient.request('/producto?page=0&size=100')
      .then(res => res.json())
      .then((data) => {
        setProductos(data.content || []);
      });
  }, []);

  // Funciones para agregar y eliminar detalles
  const handleAdd = () => {
    if (!productoId || precioUnitario === '' || isNaN(Number(cantidad)) || isNaN(Number(precioUnitario))) {
      setErrorDetalle('Completa todos los campos con valores numéricos válidos para agregar un producto');
      return;
    }
    if (Number(cantidad) <= 0 || Number(precioUnitario) <= 0) {
      setErrorDetalle('Cantidad y precio deben ser mayores a 0');
      return;
    }
    const productoObj = productos.find((p: any) => p.id === Number(productoId));
    if (!productoObj) {
      setErrorDetalle('Selecciona un producto válido');
      return;
    }
    setDetalles([
      ...detalles,
      {
        productoId: productoObj.id,
        cantidad: Number(cantidad),
        precioUnitario: Number(precioUnitario)
      }
    ]);
    setProductoId('');
    setCantidad('');
    setPrecioUnitario('');
    setErrorDetalle('');
  };

  const handleRemove = (idx: number) => {
    setDetalles(detalles.filter((_: any, i: number) => i !== idx));
  };
  // Calcular el subtotal de los detalles
  const [codigo, setCodigo] = useState(defaultValues?.codigo || '');
  const [sucursales, setSucursales] = useState<any[]>([]);
  const [proveedores, setProveedores] = useState<any[]>([]);
  // Obtener sucursalId del contexto de usuario si existe
  const userSucursalId = localStorage.getItem('user-sucursal-id') || '';
  const [sucursalId, setSucursalId] = useState(defaultValues?.sucursal?.id || userSucursalId);
  const [proveedorId, setProveedorId] = useState(defaultValues?.proveedor?.id || '');
  const [porcentajeImpuesto, setPorcentajeImpuesto] = useState(
    defaultValues?.porcentajeImpuesto !== undefined && defaultValues?.porcentajeImpuesto !== null && defaultValues?.porcentajeImpuesto !== ''
      ? defaultValues.porcentajeImpuesto
      : ''
  );
  const [observacion, setObservacion] = useState(defaultValues?.observacion || '');
  const [detalles, setDetalles] = useState(defaultValues?.detalles || []);
  // ...existing code...
  // Estado eliminado del formulario de registro
  const subTotal = detalles.reduce((acc: number, d: { cantidad: number; precioUnitario: number }) => acc + (Number(d.cantidad) * Number(d.precioUnitario)), 0);
  const total = porcentajeImpuesto ? Number(subTotal) * (1 + Number(porcentajeImpuesto) / 100) : Number(subTotal);

  useEffect(() => {
    // Cargar proveedores reales desde el backend
    apiClient.request('/proveedor?page=0&size=100')
      .then(res => res.json())
      .then((data) => {
        setProveedores(data.content || []);
      });
    // Cargar sucursales reales desde el backend
    apiClient.request('/sucursal?page=0&size=100')
      .then(res => res.json())
      .then(data => {
        setSucursales(data.content || []);
      });
    // Eliminado: no se cargan estados para el registro
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (detalles.length === 0) {
      setErrorDetalle('Agrega al menos un producto a la compra');
      return;
    }
    setErrorDetalle('');
    // Adaptar detalles al formato que espera el backend (productoId, cantidad, precioUnitario) y filtrar cualquier detalle inválido
    const detallesRequest = detalles
      .filter((d: any) => d.productoId && d.cantidad > 0 && d.precioUnitario > 0 && !isNaN(Number(d.cantidad)) && !isNaN(Number(d.precioUnitario)))
      .map((d: any) => ({
        productoId: d.productoId,
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario)
      }));
    // Validar que la sucursal seleccionada coincida con la del usuario
    if (userSucursalId && sucursalId !== userSucursalId) {
      alert('Advertencia: La sucursal seleccionada no coincide con la sucursal del usuario. La compra podría no aparecer en la lista.');
    }
    onSubmit && onSubmit({
      codigo,
      sucursalId,
      proveedorId,
      porcentajeImpuesto: Number(porcentajeImpuesto),
      subTotal,
      total,
      observacion,
      detalles: detallesRequest,
      // estado eliminado del registro
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto" id="compra-form">
      {/* Layout horizontal profesional para los campos principales */}
      <div className="flex flex-col gap-4 w-full">
        <div className="flex flex-row gap-6 w-full">
          <div className="flex-1 min-w-[220px]">
            <label className="block text-sm font-medium text-gray-700">Sucursal</label>
            <select value={sucursalId} onChange={e => setSucursalId(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2" required>
              <option value="">Selecciona una sucursal</option>
              {sucursales.map(s => (<option key={s.id} value={s.id}>{s.nombre}</option>))}
            </select>
          </div>
          <div className="flex-1 min-w-[220px]">
            <label className="block text-sm font-medium text-gray-700">Proveedor</label>
            <select value={proveedorId} onChange={e => setProveedorId(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2" required>
              <option value="">Selecciona un proveedor</option>
              {proveedores.map(p => (<option key={p.id} value={p.id}>{p.nombre}</option>))}
            </select>
          </div>
        </div>
        <div className="flex flex-row gap-6 w-full">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700">Porcentaje de Impuesto (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={porcentajeImpuesto}
              onChange={e => setPorcentajeImpuesto(e.target.value)}
              placeholder="18.00"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2"
              required
            />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700">SubTotal</label>
            <input type="number" value={subTotal.toFixed(2)} readOnly className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 bg-gray-100 text-gray-700 font-bold" />
          </div>
          <div className="flex-1 min-w-[180px]">
            <label className="block text-sm font-medium text-gray-700">Total</label>
            <input type="number" value={total.toFixed(2)} readOnly className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 bg-gray-100 text-gray-700 font-bold" />
          </div>
          {/* El campo Estado se elimina del formulario de registro, solo debe mostrarse en la lista/detalle */}
        </div>
        <div className="flex flex-row gap-6 w-full">
          <div className="flex-1 min-w-[400px]">
            <label className="block text-sm font-medium text-gray-700">Observación</label>
            <textarea value={observacion} onChange={e => setObservacion(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm px-3 py-2 resize-none" rows={2} />
          </div>
        </div>
      </div>
      {/* Detalle de productos mejorado */}
      <div className="rounded-xl border border-gray-200 shadow-lg bg-white mt-8">
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-[#11A364]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            <h2 className="text-lg font-bold text-gray-900">Detalle de productos</h2>
          </div>
        </div>
        <div className="px-6 pb-6">
          <div className="flex flex-row flex-wrap gap-4 mb-4 items-end">
            {errorDetalle && <span className="text-red-500 text-xs w-full mb-2">{errorDetalle}</span>}
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Producto</label>
              <select value={productoId} onChange={e => setProductoId(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 w-64 focus:ring-2 focus:ring-[#11A364] focus:border-[#11A364]">
                <option value="">Selecciona un producto</option>
                {productos.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.descripcion}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Cantidad</label>
              <input
                type="number"
                min={1}
                placeholder="Cantidad"
                value={cantidad}
                onChange={e => setCantidad(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 w-28 focus:ring-2 focus:ring-[#11A364] focus:border-[#11A364]"
              />
            </div>
            <div className="flex flex-row gap-2 items-end h-full">
              <div className="flex flex-col justify-end h-full">
                <label className="block text-xs font-medium text-gray-600 mb-1">Precio Unitario</label>
                <input type="number" min={0} step={0.01} placeholder="Precio Unitario" value={precioUnitario} onChange={e => setPrecioUnitario(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-2 w-40 focus:ring-2 focus:ring-[#11A364] focus:border-[#11A364]" />
              </div>
              <div className="flex items-end h-full pb-[2px]">
                <Button type="button" onClick={handleAdd} className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow transition-all">Agregar</Button>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto rounded-lg border border-gray-100 bg-gray-50" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100 sticky top-0 z-10">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cantidad</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Precio Unitario</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SubTotal</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Eliminar</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {detalles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-gray-400">No hay productos agregados.</td>
                  </tr>
                ) : (
                  detalles.map((d: any, idx: number) => (
                    <tr key={idx}>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{productos.find(p => p.id === d.productoId)?.descripcion || '-'}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{d.cantidad}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">S/ {Number(d.precioUnitario).toFixed(2)}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 font-semibold">S/ {(Number(d.cantidad) * Number(d.precioUnitario)).toFixed(2)}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        <Button type="button" variant="outline" size="sm" onClick={() => handleRemove(idx)} className="text-red-600 border-red-200 hover:bg-red-100 font-semibold rounded-lg px-3 py-1">Eliminar</Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-2">Agrega al menos un producto para que el subtotal y total se calculen correctamente.</p>
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t pt-6 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]"
        >
          Guardar
        </button>
      </div>
    </form>
  );
}

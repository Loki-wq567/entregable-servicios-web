import React, { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
interface IngresoProductoFormProps {
  onSubmit: () => void;
  onCancel?: () => void;
}

export default function IngresoProductoForm({ onSubmit, onCancel }: IngresoProductoFormProps) {
  const [loteId, setLoteId] = useState('');
  const [productoId, setProductoId] = useState('');
  const [cantidadIngresada, setCantidadIngresada] = useState('');
  const [lotes, setLotes] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchLotes() {
      try {
        const res = await apiClient.request('/lote/user/sucursal');
        const data = await res.json();
        setLotes(Array.isArray(data.content) ? data.content : []);
      } catch {
        setLotes([]);
      }
    }
    async function fetchProductos() {
      try {
        const res = await apiClient.request('/producto?page=0&size=100');
        const data = await res.json();
        setProductos(Array.isArray(data.content) ? data.content : []);
      } catch {
        setProductos([]);
      }
    }
    fetchLotes();
    fetchProductos();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.request('/ingreso-producto', {
        method: 'POST',
        body: JSON.stringify({
          loteId: loteId ? Number(loteId) : undefined,
          productoId: productoId ? Number(productoId) : undefined,
          cantidadIngresada: cantidadIngresada ? Number(cantidadIngresada) : undefined,
        }),
      });
      onSubmit();
      setLoteId('');
      setProductoId('');
      setCantidadIngresada('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700">Lote</label>
        <select
          value={loteId}
          onChange={e => setLoteId(e.target.value)}
          className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full"
          required
        >
          <option value="">Seleccione un lote...</option>
          {lotes.map((l: any) => (
            <option key={l.id} value={l.id}>{l.codigo || `Lote ${l.id}`}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Producto</label>
        <select
          value={productoId}
          onChange={e => setProductoId(e.target.value)}
          className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full"
          required
        >
          <option value="">Seleccione un producto...</option>
          {productos.map((p: any) => (
            <option key={p.id} value={p.id}>
              {p.descripcion}
              {p.modelo?.nombre ? ` - ${p.modelo.nombre}` : ''}
              {p.color?.nombre ? ` - ${p.color.nombre}` : ''}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Cantidad Ingresada</label>
        <input
          type="number"
          min={1}
          value={cantidadIngresada}
          onChange={e => setCantidadIngresada(e.target.value)}
          className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full"
          required
        />
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t mt-6 pt-6">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]"
        >
          {loading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
}

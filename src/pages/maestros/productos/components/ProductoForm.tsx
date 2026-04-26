import React, { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';


interface ProductoFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  initialData?: any;
  isLoading?: boolean;
}

interface Color {
  id: number;
  nombre: string;
}
interface Modelo {
  id: number;
  nombre: string;
}


export function ProductoForm({ onSubmit, onCancel, initialData, isLoading = false }: ProductoFormProps) {
  const [form, setForm] = useState({
    capacidad: initialData?.capacidad || '',
    precioVenta: initialData?.precioVenta || '',
    precioCompra: initialData?.precioCompra || '',
    colorId: initialData?.colorId || '',
    modeloId: initialData?.modeloId || '',
    descripcion: initialData?.descripcion || '',
    estado: initialData?.estado !== undefined ? String(initialData.estado) : '1',
  });
  const [colores, setColores] = useState<Color[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [loadingSelects, setLoadingSelects] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoadingSelects(true);
      try {
        const resColores = await apiClient.request('/color?page=0&size=100');
        const dataColores = await resColores.json();
        setColores(Array.isArray(dataColores.content) ? dataColores.content : dataColores);
        const resModelos = await apiClient.request('/modelo?page=0&size=100');
        const dataModelos = await resModelos.json();
        setModelos(Array.isArray(dataModelos.content) ? dataModelos.content : dataModelos);
      } catch (e) {
        // Puedes mostrar un error si lo deseas
      } finally {
        setLoadingSelects(false);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      capacidad: form.capacidad === '' ? null : Number(form.capacidad),
      precioVenta: form.precioVenta === '' ? null : (typeof form.precioVenta === 'string' ? parseFloat(form.precioVenta) : form.precioVenta),
      precioCompra: form.precioCompra === '' ? null : (typeof form.precioCompra === 'string' ? parseFloat(form.precioCompra) : form.precioCompra),
      colorId: form.colorId === '' ? null : Number(form.colorId),
      modeloId: form.modeloId === '' ? null : Number(form.modeloId),
      estado: form.estado === '' ? null : Number(form.estado),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full md:w-[700px] max-w-[700px]">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Capacidad *</label>
          <input
            name="capacidad"
            type="number"
            value={form.capacidad}
            onChange={handleChange}
            placeholder="Capacidad del producto"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Precio Venta *</label>
          <input
            name="precioVenta"
            type="number"
            value={form.precioVenta}
            onChange={handleChange}
            placeholder="Precio de venta"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Precio Compra *</label>
          <input
            name="precioCompra"
            type="number"
            value={form.precioCompra}
            onChange={handleChange}
            placeholder="Precio de compra"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color *</label>
          <select
            name="colorId"
            value={form.colorId}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
            disabled={loadingSelects}
          >
            <option value="">Selecciona un color</option>
            {colores.map((color) => (
              <option key={color.id} value={color.id}>{color.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Modelo *</label>
          <select
            name="modeloId"
            value={form.modeloId}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
            disabled={loadingSelects}
          >
            <option value="">Selecciona un modelo</option>
            {modelos.map((modelo) => (
              <option key={modelo.id} value={modelo.id}>{modelo.nombre}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
          <select
            name="estado"
            value={form.estado}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          >
            <option value="1">Activo</option>
            <option value="0">Inactivo</option>
          </select>
        </div>
        <div className="md:col-span-3">
          <label className="block text-sm font-medium text-gray-700 mb-2">Descripción *</label>
          <input
            name="descripcion"
            type="text"
            value={form.descripcion}
            onChange={handleChange}
            placeholder="Descripción del producto"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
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
          disabled={isLoading}
          className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]"
        >
          {isLoading ? 'Guardando...' : (initialData ? 'Guardar Cambios' : 'Registrar Producto')}
        </button>
      </div>
    </form>
  );
}

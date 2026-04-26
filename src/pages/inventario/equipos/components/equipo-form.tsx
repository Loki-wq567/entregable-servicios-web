import React, { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

interface EquipoFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  defaultValues?: any;
  isLoading?: boolean;
  onlyCorregirProducto?: boolean;
}

const EquipoForm: React.FC<EquipoFormProps> = ({
  onSubmit,
  onCancel,
  defaultValues,
  isLoading = false,
  onlyCorregirProducto = false,
}) => {
  const [formData, setFormData] = useState({
    ingresoProductoId: defaultValues?.ingresoProductoId || '',
    motivo: defaultValues?.motivo || '',
    imei: defaultValues?.imei || '',
    descripcion: defaultValues?.descripcion || '',
    procedencia: defaultValues?.procedencia || '',
    bateriaCondicion: defaultValues?.bateriaCondicion || '',
    estado: defaultValues?.estado || 'DISPONIBLE',
    nuevoIngresoProductoId: '', // Para corrección
  });

  const [ingresosPendientes, setIngresosPendientes] = useState<any[]>([]);
  const [productos, setProductos] = useState<any[]>([]);

  useEffect(() => {
    async function fetchIngresosPendientes() {
      try {
        const res = await apiClient.request('/ingreso-producto/pendientes');
        const data = await res.json();
        setIngresosPendientes(Array.isArray(data.content) ? data.content : []);
      } catch (err) {
        setIngresosPendientes([]);
      }
    }

    fetchIngresosPendientes();

    // Cargar productos para poder mostrar la descripción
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (onlyCorregirProducto) {
      onSubmit({
        nuevoIngresoProductoId: formData.nuevoIngresoProductoId ? Number(formData.nuevoIngresoProductoId) : undefined,
        motivo: formData.motivo,
      });
    } else {
      onSubmit({
        ingresoProductoId: formData.ingresoProductoId ? Number(formData.ingresoProductoId) : undefined,
        imei: formData.imei,
        descripcion: formData.descripcion,
        procedencia: formData.procedencia,
        bateriaCondicion: formData.bateriaCondicion,
        estado: formData.estado,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        {onlyCorregirProducto ? (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Nuevo ingreso de producto</label>
              {ingresosPendientes.length === 0 ? (
                <div className="mt-2 text-sm text-red-600">No hay ingresos pendientes para esta sucursal.</div>
              ) : (
                <select
                  name="nuevoIngresoProductoId"
                  value={formData.nuevoIngresoProductoId}
                  onChange={handleChange}
                  className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  required
                >
                  <option value="">Seleccione un ingreso...</option>
                  {ingresosPendientes.map((ingreso) => (
                    <option key={ingreso.id} value={ingreso.id}>
                      {productos.find((p) => p.id === ingreso.producto?.id)?.descripcion ||
                        ingreso.producto?.nombre ||
                        ingreso.descripcion ||
                        'Sin descripción'}
                      {ingreso.modelo?.nombre ? ` - ${ingreso.modelo.nombre}` : ingreso.modeloNombre ? ` - ${ingreso.modeloNombre}` : ''}
                      {ingreso.color?.nombre ? ` - ${ingreso.color.nombre}` : ingreso.colorNombre ? ` - ${ingreso.colorNombre}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Motivo de la corrección</label>
              <input
                type="text"
                name="motivo"
                value={formData.motivo}
                onChange={handleChange}
                className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                placeholder="Motivo de la corrección"
                required
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ingreso pendiente</label>
              {ingresosPendientes.length === 0 ? (
                <div className="mt-2 text-sm text-red-600">No hay ingresos pendientes para esta sucursal.</div>
              ) : (
                <select
                  name="ingresoProductoId"
                  value={formData.ingresoProductoId}
                  onChange={handleChange}
                  className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  required
                >
                  <option value="">Seleccione un ingreso...</option>
                  {ingresosPendientes.map((ingreso) => (
                    <option key={ingreso.id} value={ingreso.id}>
                      {productos.find((p) => p.id === ingreso.producto?.id)?.descripcion ||
                        ingreso.producto?.nombre ||
                        ingreso.descripcion ||
                        'Sin descripción'}
                      {ingreso.modelo?.nombre ? ` - ${ingreso.modelo.nombre}` : ingreso.modeloNombre ? ` - ${ingreso.modeloNombre}` : ''}
                      {ingreso.color?.nombre ? ` - ${ingreso.color.nombre}` : ingreso.colorNombre ? ` - ${ingreso.colorNombre}` : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">IMEI</label>
              <input
                type="text"
                name="imei"
                value={formData.imei}
                onChange={handleChange}
                className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Descripción</label>
              <input
                type="text"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Procedencia</label>
              <input
                type="text"
                name="procedencia"
                value={formData.procedencia}
                onChange={handleChange}
                className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Condición de Batería</label>
              <select
                name="bateriaCondicion"
                value={formData.bateriaCondicion}
                onChange={handleChange}
                className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                required
              >
                <option value="">Seleccione...</option>
                <option value="NUEVA">🔵 Nueva</option>
                <option value="EXCELENTE">🟢 Excelente</option>
                <option value="BUENA">🟡 Buena</option>
                <option value="REGULAR">🟠 Regular</option>
                <option value="MALA">🔴 Mala</option>
              </select>
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 border-t mt-6 pt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
            disabled={isLoading}
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]"
          >
            {isLoading ? 'Guardando...' : onlyCorregirProducto ? 'Corregir' : 'Guardar'}
          </button>
        </div>
      </div>
    </form>
  );
};

export default EquipoForm;

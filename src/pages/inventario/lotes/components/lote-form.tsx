import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';

interface LoteFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  defaultValues?: any;
  isLoading?: boolean;
}

const LoteForm: React.FC<LoteFormProps> = ({
  onSubmit,
  onCancel,
  defaultValues,
  isLoading = false,
}) => {
  const [formData, setFormData] = useState({
    compraId: '',
    observacion: '',
  });
  const [compras, setCompras] = useState<any[]>([]);

  useEffect(() => {
    if (defaultValues) {
      setFormData({
        compraId: defaultValues.compra?.id || '',
        observacion: defaultValues.observacion || '',
      });
    }
  }, [defaultValues]);

  useEffect(() => {
    async function fetchCompras() {
      try {
        const res = await apiClient.request('/compras/user/sucursal');
        const data = await res.json();
        const comprasArr = Array.isArray(data.content) ? data.content : [];
        // Log temporal para depuración
        console.log('Compras recibidas:', comprasArr.map((c: any) => ({ id: c.id, estado: c.estado })));
        setCompras(comprasArr);
      } catch (err) {
        setCompras([]);
      }
    }
    fetchCompras();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      compraId: formData.compraId ? Number(formData.compraId) : undefined,
      observacion: formData.observacion,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Mostrar el código solo si se está editando un lote existente */}
      {defaultValues?.codigo && (
        <div>
          <label className="block text-sm font-medium text-gray-700">Código</label>
          <input
            type="text"
            name="codigo"
            value={defaultValues.codigo}
            readOnly
            className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full bg-gray-100"
          />
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-gray-700">Compra</label>
        <select
          name="compraId"
          value={formData.compraId}
          onChange={handleChange}
          className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full"
          required
        >
          <option value="">Seleccione una compra...</option>
          {compras
            .filter((c: any) => {
              // Filtrar ignorando mayúsculas/minúsculas y espacios
              const estado = (c.estado || '').toString().trim().toUpperCase();
              return estado !== 'ANULADO';
            })
            .map((c: any) => (
              <option key={c.id} value={c.id}>{c.codigo || c.numeroDocumento || `Compra ${c.id}`}</option>
            ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Observación</label>
        <input
          type="text"
          name="observacion"
          value={formData.observacion}
          onChange={handleChange}
          className="mt-1 px-4 py-2 border border-gray-300 rounded-lg w-full"
        />
      </div>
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
          {isLoading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  );
};

export default LoteForm;

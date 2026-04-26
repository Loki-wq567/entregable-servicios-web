import { useState, useEffect } from 'react';

interface CategoriaFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  defaultValues?: any;
  isLoading?: boolean;
}

export function CategoriaForm({
  onSubmit,
  onCancel,
  defaultValues,
  isLoading = false,
}: CategoriaFormProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    estado: '1',
  });

  useEffect(() => {
    if (defaultValues) {
      setFormData({
        nombre: defaultValues.nombre || '',
        descripcion: defaultValues.descripcion || '',
        estado: String(defaultValues.estado ?? '1'),
      });
    }
  }, [defaultValues]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // CategoriaRequestDTO espera: nombre (String), descripcion (String), estado (Integer)
    onSubmit({
      nombre: formData.nombre,
      descripcion: formData.descripcion,
      estado: Number(formData.estado),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
          <input
            name="nombre"
            value={formData.nombre}
            onChange={handleChange}
            placeholder="Nombre de la categoría"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Descripción *</label>
          <textarea
            name="descripcion"
            value={formData.descripcion}
            onChange={handleChange}
            placeholder="Descripción de la categoría"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            rows={3}
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
          <select
            name="estado"
            value={formData.estado}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          >
            <option value="1">Activo</option>
            <option value="0">Inactivo</option>
          </select>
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
          {isLoading ? 'Guardando...' : (defaultValues ? 'Guardar Cambios' : 'Crear Categoría')}
        </button>
      </div>
    </form>
  );
}

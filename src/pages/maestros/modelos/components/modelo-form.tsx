import { useState, useEffect } from 'react';

interface ModeloFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
  defaultValues?: any;
  isLoading?: boolean;
  marcas: any[];
  categorias: any[];
}

export function ModeloForm({
  onSubmit,
  onCancel,
  defaultValues,
  isLoading = false,
  marcas,
  categorias,
}: ModeloFormProps) {
  const [formData, setFormData] = useState({
    nombre: '',
    marcaId: '',
    categoriaId: '',
    estado: '1',
  });

  useEffect(() => {
    if (defaultValues) {
      setFormData({
        nombre: defaultValues.nombre || '',
        marcaId: String(defaultValues.marca?.id || defaultValues.marcaId || ''),
        categoriaId: String(defaultValues.categoria?.id || defaultValues.categoriaId || ''),
        estado: String(defaultValues.estado ?? '1'),
      });
    }
  }, [defaultValues]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      nombre: formData.nombre,
      marcaId: Number(formData.marcaId),
      categoriaId: Number(formData.categoriaId),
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
            placeholder="Nombre del modelo"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Marca *</label>
          <select
            name="marcaId"
            value={formData.marcaId}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          >
            <option value="">Selecciona una marca</option>
            {marcas
              .filter(m => m.estado === 1 || m.estado === '1')
              .map(marca => (
                <option key={marca.id} value={marca.id}>
                  {marca.nombre}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Categoría *</label>
          <select
            name="categoriaId"
            value={formData.categoriaId}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            required
          >
            <option value="">Selecciona una categoría</option>
            {categorias
              .filter(c => c.estado === 1 || c.estado === '1')
              .map(categoria => (
                <option key={categoria.id} value={categoria.id}>
                  {categoria.nombre}
                </option>
              ))}
          </select>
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
          {isLoading ? 'Guardando...' : (defaultValues ? 'Guardar Cambios' : 'Crear Modelo')}
        </button>
      </div>
    </form>
  );
}

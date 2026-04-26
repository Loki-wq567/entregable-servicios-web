// Componente EmpleadoOptionsMenu extraído fuera del componente principal
function EmpleadoOptionsMenu({ onEdit }: { onEdit: () => void }) {
  const [open, setOpen] = useStateReact(false);
  const menuRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
        onClick={() => setOpen((v) => !v)}
        title="Opciones"
        aria-label="Opciones"
        type="button"
        style={{ zIndex: 51 }}
      >
        {/* Icono hamburguesa de 3 líneas */}
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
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
              className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => { setOpen(false); onEdit(); }}
            >
              {/* Ícono lápiz */}
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6" />
              </svg>
              Editar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRef, useState as useStateReact } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { apiClient } from '@/lib/api';
import { Search } from 'lucide-react';
import { Error404 } from '@/errors/error-404';
import { Error500 } from '@/errors/error-500';

interface Permiso {
  id: number;
  nombre?: string;
  codigo?: string;
  descripcion?: string;
}

interface Rol {
  id?: number;
  nombre: string;
  descripcion: string;
  estado: string | number; // 1 | 0 o '1' | '0'
  permisos: Permiso[];
}

interface Empleado {
  id?: number;
  dni: string;
  nombres: string;
  apellidos: string;
  sucursalId?: number | string;
  telefono: string;
  direccion: string;
  cargo: string;
  estado: string | number; // 1 | 0 o '1' | '0'
}


const initialRol: Rol = {
  nombre: '',
  descripcion: '',
  estado: '1', // por defecto Activo
  permisos: [],
};

const initialEmpleado: Empleado = {
  dni: '',
  nombres: '',
  apellidos: '',
  sucursalId: '',
  telefono: '',
  direccion: '',
  cargo: '',
  estado: '1', // por defecto Activo (como string para el select, se convierte a int en backend)
};

export default function GestionUsuariosPage() {
  // Modal de detalles de rol
  // Modal de gestión de permisos de rol
    // Rol
    const [rolesList, setRolesList] = useState<Rol[]>([]);
    const [formRol, setFormRol] = useState<Rol>(initialRol);
    // Lista fija de permisos (hardcodeada)
    const permisosFijos: Permiso[] = [
      { id: 1, codigo: 'USR_CREATE', descripcion: 'Crear usuarios' },
      { id: 2, codigo: 'VENTAS_READ', descripcion: 'Ver ventas' },
      { id: 3, codigo: 'VENTAS_WRITE', descripcion: 'Crear/editar ventas' },
      { id: 4, codigo: 'INVENTARIO_READ', descripcion: 'Ver inventario' },
      { id: 5, codigo: 'INVENTARIO_WRITE', descripcion: 'Gestionar inventario' },
      { id: 6, codigo: 'EMPLEADOS_READ', descripcion: 'Ver empleados' },
      { id: 7, codigo: 'EMPLEADOS_WRITE', descripcion: 'Gestionar empleados' },
      { id: 8, codigo: 'REPORTES', descripcion: 'Acceso a reportes' },
    ];
    const [loadingRol, setLoadingRol] = useState(false);
    const [errorRol, setErrorRol] = useState('');
    const [openRol, setOpenRol] = useState(false);
    const [editRolId, setEditRolId] = useState<number | null>(null);
  
  // Configuración de tabs con títulos y descripciones
  const tabsConfig = {
    usuarios: {
      title: 'Gestión de Usuarios',
      description: 'Administra los usuarios del sistema, asigna roles y controla permisos de acceso'
    },
    empleados: {
      title: 'Gestión de Empleados',
      description: 'Administra el registro completo de empleados de tu organización'
    },
    roles: {
      title: 'Gestión de Roles',
      description: 'Define roles personalizados y administra los permisos asociados'
    }
  };

  // Empleado
  const [empleados, setEmpleados] = useState<Empleado[]>([]);
  const [formEmpleado, setFormEmpleado] = useState<Empleado>(initialEmpleado);
  const [loadingEmpleado, setLoadingEmpleado] = useState(false);
  const [errorEmpleado, setErrorEmpleado] = useState('');
  const [openEmpleado, setOpenEmpleado] = useState(false);
  const [editEmpleadoId, setEditEmpleadoId] = useState<number | null>(null);
  const [loadingDni, setLoadingDni] = useState(false);
  // Usuario
  const [usuarios, setUsuarios] = useState<{ id: number; username: string; rol?: string; nombres?: string; apellidos?: string; cargo?: string; estado?: number }[]>([]);
  const [formUsuario, setFormUsuario] = useState({ username: '', password: '', email: '', rolId: '', empleadoId: '', estado: '1' });
  const [searchUser, setSearchUser] = useState('');
  // Estados globales para errores
  const [globalError, setGlobalError] = useState<'404' | '500' | null>(null);
  const [sucursales, setSucursales] = useState<{ id: number; nombre: string }[]>([]);
  const [roles, setRoles] = useState<{ id: number; nombre: string }[]>([]);
  const [selectedSucursal, setSelectedSucursal] = useState<string>('');
  const [selectedSucursalEmpleados, setSelectedSucursalEmpleados] = useState<string>('');
  // Buscador para roles
  const [searchRol, setSearchRol] = useState('');
    // Cargar sucursales y roles al montar
    useEffect(() => {
      fetchSucursales();
      fetchRoles();
    }, []);

    const fetchSucursales = async () => {
      try {
        const res = await apiClient.request('/sucursal');
        if (!res.ok) {
          if (res.status === 404) setGlobalError('404');
          else setGlobalError('500');
          return;
        }
        setGlobalError(null);
        const data = await res.json();
        setSucursales(Array.isArray(data) ? data : data.content || []);
      } catch {
        setGlobalError('500');
        setSucursales([]);
      }
    };

    const fetchRoles = async () => {
      try {
        const res = await apiClient.request('/rol');
        if (!res.ok) {
          if (res.status === 404) setGlobalError('404');
          else setGlobalError('500');
          return;
        }
        setGlobalError(null);
        const data = await res.json();
        setRoles(Array.isArray(data) ? data : data.content || []);
      } catch {
        setGlobalError('500');
        setRoles([]);
      }
    };
  const [loadingUsuario, setLoadingUsuario] = useState(false);
  const [errorUsuario, setErrorUsuario] = useState('');
  const [openUsuario, setOpenUsuario] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  // Estados para el modal de cambio de contraseña
  const [openPasswordModal, setOpenPasswordModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [errorPassword, setErrorPassword] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  // Modales de éxito
  const [successMessage, setSuccessMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  // General
  const [searchTerm, setSearchTerm] = useState('');

  const [activeTab, setActiveTab] = useState<'usuarios' | 'empleados' | 'roles'>('usuarios');

  useEffect(() => {
    fetchEmpleados();
    fetchRolesList();
    fetchSucursales();
    fetchEmpleados();
  }, []);

  useEffect(() => {
    fetchEmpleados();
  }, [selectedSucursalEmpleados]);

  // Función para mostrar modal de éxito
  const showSuccessModal = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    // Auto-cerrar después de 5 segundos
    setTimeout(() => {
      setShowSuccess(false);
    }, 5000);
  };

  // Cargar usuarios cuando cambia la sucursal seleccionada
  // Forzar recarga de usuarios y limpiar búsqueda al cambiar filtro
  useEffect(() => {
    setSearchUser('');
    if (selectedSucursal && selectedSucursal !== '') {
      fetchUsuariosPorSucursal(selectedSucursal);
    } else {
      setUsuarios([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSucursal]);

  // Obtener todos los usuarios (sin filtro de sucursal)

  // Cargar usuarios cuando cambia la sucursal seleccionada
  useEffect(() => {
    setSearchUser('');
    if (selectedSucursal && selectedSucursal !== '') {
      fetchUsuariosPorSucursal(selectedSucursal);
    } else {
      setUsuarios([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSucursal]);

  // Usuarios
  // Ya no se usa fetchUsuarios global, sino por sucursal
  const fetchUsuariosPorSucursal = async (sucursalId: string) => {
    try {
      const res = await apiClient.request(`/user/sucursal/${sucursalId}`);
      if (!res.ok) return;
      const data = await res.json();
      setUsuarios(Array.isArray(data) ? data : data.content || []);
    } catch {
      setUsuarios([]);
    }
  };


    const fetchRolesList = async () => {
      try {
        const res = await apiClient.request('/rol');
        if (!res.ok) return;
        const data = await res.json();
        // Backend devuelve RolResponseDTO[] con permisos: List<String> (códigos)
        // Convertir permisos string[] a objetos Permiso[] para mostrar en tabla
        const rolesFormatted = (Array.isArray(data) ? data : data.content || []).map((rol: any) => ({
          ...rol,
          permisos: convertPermisosStringToObjects(rol.permisos || [])
        }));
        setRolesList(rolesFormatted);
      } catch {
        setRolesList([]);
      }
    };

    const fetchRolDetails = async (rolId: number) => {
      try {
        const res = await apiClient.request(`/rol/${rolId}`);
        if (!res.ok) {
          console.error('Error al obtener detalles del rol:', res.status);
          return null;
        }
        const rolData = await res.json();
        // Backend devuelve RolResponseDTO con permisos: List<String> (códigos), NO devuelve estado
        // Convertir permisos string[] a objetos Permiso[]
        return {
          ...rolData,
          permisos: convertPermisosStringToObjects(rolData.permisos || []),
          estado: 1 // Por defecto activo ya que backend no devuelve estado en la respuesta
        };
      } catch (err) {
        console.error('Error fetching rol details:', err);
        return null;
      }
    };

    // Convertir strings de permisos (códigos) a objetos de permisos
    const convertPermisosStringToObjects = (permisosStrings: string[]): Permiso[] => {
      if (!Array.isArray(permisosStrings)) return [];
      return permisosStrings
        .map(codigo => permisosFijos.find(p => p.codigo === codigo))
        .filter((p): p is Permiso => p !== undefined);
    };
    // Rol
    const handleChangeRol = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target;
      setFormRol(f => ({ ...f, [name]: value }));
    };

    // ...

    const handleSubmitRol = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoadingRol(true);
      setErrorRol('');
      try {
        if (!formRol.nombre || !formRol.descripcion || formRol.permisos.length === 0) {
          setErrorRol('Completa todos los campos obligatorios.');
          setLoadingRol(false);
          return;
        }
        const permissionIds = Array.isArray(formRol.permisos)
          ? formRol.permisos.map(p => typeof p === 'object' ? p.id : p)
          : [];
        const payload = {
          nombre: formRol.nombre,
          descripcion: formRol.descripcion,
          estado: parseInt(formRol.estado as string, 10),
          permissionIds,
        };
        let res;
        if (editRolId) {
          res = await apiClient.request(`/rol/${editRolId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
        } else {
          res = await apiClient.request('/rol', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
        }
        if (!res.ok) {
          const txt = await res.text().catch(() => null);
          throw new Error(`Error al guardar rol: ${res.status} ${res.statusText} ${txt || ''}`);
        }
        const message = editRolId ? 'Rol se editó correctamente' : 'Rol creado correctamente';
        showSuccessModal(message);
        setFormRol(initialRol);
        setOpenRol(false);
        setEditRolId(null);
        fetchRolesList();
      } catch (err) {
        setErrorRol(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoadingRol(false);
      }
    };


  const fetchEmpleados = async () => {
    setLoadingEmpleado(true);
    setErrorEmpleado('');
    try {
      const sucId = (selectedSucursalEmpleados || '').trim();
      const endpoint = sucId ? `/empleado/sucursal/${sucId}` : '/empleado';
      const res = await apiClient.request(endpoint);
      
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(`Error al obtener empleados: ${res.status} ${res.statusText} ${txt || ''}`);
      }

      const data = await res.json();
      setEmpleados(Array.isArray(data) ? data : data.content || []);
    } catch (err) {
      setErrorEmpleado(err instanceof Error ? err.message : 'Error desconocido');
      setEmpleados([]);
    } finally {
      setLoadingEmpleado(false);
    }
  };

  // Empleado
  const handleChangeEmpleado = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormEmpleado(f => ({ ...f, [name]: value }));
  };

  const handleSearchDni = async () => {
    if (!formEmpleado.dni || formEmpleado.dni.length !== 8) {
      setErrorEmpleado('Debe ingresar un DNI válido de 8 dígitos');
      return;
    }

    setLoadingDni(true);
    setErrorEmpleado('');

    try {
      const res = await apiClient.request(`/data/dni?dni=${formEmpleado.dni}`, { method: 'GET' });
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(`Error al buscar DNI: ${res.status} ${res.statusText} ${txt || ''}`);
      }
      const data: {
        first_name?: string;
        first_last_name?: string;
        second_last_name?: string;
        full_name?: string;
        document_number?: string;
      } = await res.json();

      // Autocompletar nombres y apellidos
      setFormEmpleado(f => ({
        ...f,
        nombres: data.first_name || '',
        apellidos: `${data.first_last_name || ''} ${data.second_last_name || ''}`.trim(),
      }));
    } catch (error: any) {
      console.error('Error al buscar DNI:', error);
      setErrorEmpleado(error?.message || 'Error al buscar DNI. Verifique el número ingresado.');
    } finally {
      setLoadingDni(false);
    }
  };
  // Usuario
  const handleChangeUsuario = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormUsuario(f => ({ ...f, [name]: value }));
  };

  // Empleado
  const handleSubmitEmpleado = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingEmpleado(true);
    setErrorEmpleado('');
    try {
      if (!formEmpleado.sucursalId && !selectedSucursalEmpleados) {
        setErrorEmpleado('Selecciona una sucursal.');
        setLoadingEmpleado(false);
        return;
      }
      // Convertir estado a número antes de enviar
      const payload = {
        ...formEmpleado,
        sucursalId: Number(formEmpleado.sucursalId || selectedSucursalEmpleados),
        estado: parseInt(formEmpleado.estado as string, 10)
      };
      
      let res;
      if (editEmpleadoId) {
        // Editar empleado existente
        res = await apiClient.request(`/empleado/${editEmpleadoId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        // Crear nuevo empleado
        res = await apiClient.request('/empleado', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }
      
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(`Error al guardar empleado: ${res.status} ${res.statusText} ${txt || ''}`);
      }
      const message = editEmpleadoId ? 'Empleado se editó correctamente' : 'Empleado creado correctamente';
      showSuccessModal(message);
      setFormEmpleado({ ...initialEmpleado, sucursalId: selectedSucursalEmpleados || '' });
      setEditEmpleadoId(null);
      fetchEmpleados();
      setOpenEmpleado(false);
    } catch (err) {
      setErrorEmpleado(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoadingEmpleado(false);
    }
  };
  // Usuario
  const handleSubmitUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingUsuario(true);
    setErrorUsuario('');
    try {
      // Validar campos obligatorios
      if (!formUsuario.username || !formUsuario.password || !formUsuario.rolId || !formUsuario.empleadoId || !formUsuario.estado) {
        setErrorUsuario('Completa todos los campos obligatorios.');
        setLoadingUsuario(false);
        return;
      }
      if (formUsuario.username.length < 4) {
        setErrorUsuario('El username debe tener al menos 4 caracteres.');
        setLoadingUsuario(false);
        return;
      }
      if (formUsuario.password.length < 8) {
        setErrorUsuario('La contraseña debe tener al menos 8 caracteres.');
        setLoadingUsuario(false);
        return;
      }
      const payload = {
        username: formUsuario.username,
        password: formUsuario.password,
        email: formUsuario.email,
        rolId: Number(formUsuario.rolId),
        empleadoId: Number(formUsuario.empleadoId),
        estado: Number(formUsuario.estado)
      };
      const res = await apiClient.request('/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(`Error al guardar usuario: ${res.status} ${res.statusText} ${txt || ''}`);
      }
      showSuccessModal('Usuario creado correctamente');
      setFormUsuario({ username: '', password: '', email: '', rolId: '', empleadoId: '', estado: '1' });
      setOpenUsuario(false);
    } catch (err) {
      setErrorUsuario(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoadingUsuario(false);
    }
  };

  // Función para abrir el modal desde el menú de usuario
  const handleOpenPasswordModal = (userId: number) => {
    setSelectedUserId(userId);
    setNewPassword('');
    setConfirmPassword('');
    setErrorPassword('');
    setOpenPasswordModal(true);
  };

  // Función para enviar el cambio de contraseña
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    
    // Validar que las contraseñas coincidan
    if (newPassword !== confirmPassword) {
      setErrorPassword('Las contraseñas no coinciden');
      return;
    }
    
    if (newPassword.length < 8) {
      setErrorPassword('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    
    setLoadingPassword(true);
    setErrorPassword('');
    try {
      const res = await apiClient.request(`/user/${selectedUserId}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ newPassword, confirmPassword }),
        headers: { 'Content-Type': 'application/json' }
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => null);
        throw new Error(`Error: ${res.status} ${res.statusText} ${txt || ''}`);
      }
      showSuccessModal('Contraseña actualizada correctamente');
      setOpenPasswordModal(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setErrorPassword(err.message || 'Error al cambiar la contraseña');
    } finally {
      setLoadingPassword(false);
    }
  };

  const filteredEmpleados = empleados.filter(emp =>
    emp.nombres.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.apellidos.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.dni.includes(searchTerm) ||
    emp.cargo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto pt-4 px-4 sm:px-6 lg:px-8">
      {/* Encabezado dinámico según la tab seleccionada */}
      <div className="mb-8">
        <div className="flex items-end justify-between">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{tabsConfig[activeTab as keyof typeof tabsConfig].title}</h1>
            <p className="text-gray-500 text-sm mt-3">{tabsConfig[activeTab as keyof typeof tabsConfig].description}</p>
          </div>
        </div>
      </div>

      {/* Botones para alternar entre Usuarios, Empleados y Roles */}
      <div className="flex flex-col sm:flex-row gap-4 justify-start my-8">
        <Button
          className={[
            'font-semibold px-8 py-3 rounded-lg shadow transition-all duration-200 border border-[#11A364]',
            activeTab === 'usuarios' ? 'bg-[#11A364] text-white' : 'bg-white text-[#11A364]',
            'hover:bg-[#0e8e54] hover:text-white'
          ].join(' ')}
          onClick={() => setActiveTab('usuarios')}
        >
          Usuarios
        </Button>
        <Button
          className={[
            'font-semibold px-8 py-3 rounded-lg shadow transition-all duration-200 border border-[#11A364]',
            activeTab === 'empleados' ? 'bg-[#11A364] text-white' : 'bg-white text-[#11A364]',
            'hover:bg-[#0e8e54] hover:text-white'
          ].join(' ')}
          onClick={() => setActiveTab('empleados')}
        >
          Empleados
        </Button>
        <Button
          className={[
            'font-semibold px-8 py-3 rounded-lg shadow transition-all duration-200 border border-[#11A364]',
            activeTab === 'roles' ? 'bg-[#11A364] text-white' : 'bg-white text-[#11A364]',
            'hover:bg-[#0e8e54] hover:text-white'
          ].join(' ')}
          onClick={() => setActiveTab('roles')}
        >
          Roles
        </Button>
      </div>

      {/* Mostrar error global si existe */}
      {globalError && (
        <div className="mb-8 p-8 bg-white border border-gray-200 rounded-xl shadow-lg flex items-center justify-center min-h-[400px]">
          {globalError === '404' ? <Error404 /> : <Error500 />}
        </div>
      )}

      {/* Lista de Usuarios */}
      {activeTab === 'usuarios' && !globalError && (
        <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
          <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="mb-4 md:mb-0">
              <h2 className="text-xl font-bold text-gray-900">Lista de Usuarios</h2>
              <p className="text-gray-600 text-sm mt-1">
                {usuarios.length} usuarios registrados
              </p>
            </div>
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                value={selectedSucursal}
                onChange={e => setSelectedSucursal(e.target.value)}
              >
                <option value="">Filtrar por sucursal</option>
                {sucursales.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
              <input
                type="text"
                value={searchUser}
                onChange={e => setSearchUser(e.target.value)}
                placeholder="Buscar usuario, nombre o apellido..."
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                disabled={selectedSucursal === ''}
              />
              <Button
                className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
                onClick={() => setOpenUsuario(true)}
                title="Crea un nuevo usuario para acceso al sistema. Usa un nombre de usuario único."
                disabled={selectedSucursal === ''}
              >
                Crear Usuario
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  {/* <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th> */}
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rol</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cargo</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {selectedSucursal === '' ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-4 text-center text-gray-500">Selecciona una sucursal para ver los usuarios.</td>
                  </tr>
                ) : (
                  usuarios.filter(u => {
                    const term = searchUser.toLowerCase();
                    return (
                      (u.username || '').toLowerCase().includes(term) ||
                      (`${u.nombres || ''} ${u.apellidos || ''}`).toLowerCase().includes(term)
                    );
                  }).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-4 text-center text-gray-500">No hay usuarios registrados.</td>
                    </tr>
                  ) : (
                    usuarios
                      .filter(u => {
                        const term = searchUser.toLowerCase();
                        return (
                          (u.username || '').toLowerCase().includes(term) ||
                          (`${u.nombres || ''} ${u.apellidos || ''}`).toLowerCase().includes(term)
                        );
                      })
                      .map(u => (
                        <tr key={u.id}>
                          {/* <td className="px-4 py-2 whitespace-nowrap text-sm">
                            <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 font-mono border border-gray-300">
                              {u.id}
                            </span>
                          </td> */}
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{u.username}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{u.rol || ''}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{`${u.nombres || ''} ${u.apellidos || ''}`.trim()}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{u.cargo || ''}</td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm">
                            {u.estado === 1 ? (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#e6f9f1] text-[#11A364] border border-[#11A364]">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="#11A364" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#11A364" /></svg>
                                Activo
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#ffeaea] text-[#d32f2f] border border-[#d32f2f]">
                                <svg className="w-3 h-3 mr-1" fill="none" stroke="#d32f2f" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#d32f2f" /></svg>
                                Inactivo
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                            <UserOptionsMenu
                              userId={u.id}
                              onChangePassword={handleOpenPasswordModal}
                            />
                          </td>
                        </tr>
                      ))
                  )
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Lista de Roles */}
      {activeTab === 'roles' && !globalError && (
        <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
          <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="mb-4 md:mb-0">
              <h2 className="text-xl font-bold text-gray-900">Lista de Roles</h2>
              <p className="text-gray-600 text-sm mt-1">
                {rolesList.length} roles registrados
              </p>
            </div>
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <input
                type="text"
                value={searchRol}
                onChange={e => setSearchRol(e.target.value)}
                placeholder="Buscar rol..."
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
              />
              <Button
                className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
                onClick={() => { setOpenRol(true); setEditRolId(null); setFormRol(initialRol); }}
                title="Crea un nuevo rol y asigna permisos."
              >
                Crear Rol
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto" style={{ maxHeight: '400px', overflowY: 'auto' }}>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  {/* <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th> */}
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Descripcion</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rolesList.filter(rol =>
                  rol.nombre.toLowerCase().includes(searchRol.toLowerCase()) ||
                  rol.descripcion.toLowerCase().includes(searchRol.toLowerCase())
                ).length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-gray-500">No hay roles registrados.</td>
                  </tr>
                ) : (
                  rolesList
                    .filter(rol =>
                      rol.nombre.toLowerCase().includes(searchRol.toLowerCase()) ||
                      rol.descripcion.toLowerCase().includes(searchRol.toLowerCase())
                    )
                    .map((rol) => (
                      <tr key={rol.id}>
                        {/* <td className="px-4 py-2 whitespace-nowrap text-sm">
                          <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 font-mono border border-gray-300">
                            {rol.id}
                          </span>
                        </td> */}
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{rol.nombre}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{rol.descripcion}</td>
                        <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                          {/* Menú hamburguesa */}
                          <RoleOptionsMenu
                            onEdit={async () => {
                              const rolData = await fetchRolDetails(rol.id ?? 0);
                              if (!rolData) {
                                console.error('No se pudo cargar el rol');
                                return;
                              }
                              
                              // fetchRolDetails ya devuelve permisos convertidos a objetos Permiso[]
                              setFormRol({
                                id: rolData.id,
                                nombre: rolData.nombre,
                                descripcion: rolData.descripcion,
                                estado: rolData.estado,
                                permisos: rolData.permisos || [],
                              });
                              setEditRolId(rolData.id ?? null);
                              setOpenRol(true);
                            }}
                          />
                        </td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal de creación de rol */}
      <Dialog open={openRol} onOpenChange={(v) => { setOpenRol(v); if (!v) setEditRolId(null); }}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle>{editRolId ? 'Editar Rol' : 'Crear Rol'}</DialogTitle>
            <DialogDescription>{editRolId ? 'Modifica los detalles del rol' : 'Crea un nuevo rol con permisos'}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitRol}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre del Rol *</label>
                <input name="nombre" value={formRol.nombre} onChange={handleChangeRol} placeholder="Administrador" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción *</label>
                <textarea name="descripcion" value={formRol.descripcion} onChange={handleChangeRol} placeholder="Rol con acceso total" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
                <select
                  name="estado"
                  value={formRol.estado}
                  onChange={handleChangeRol}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  required
                >
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Permisos *</label>
                <div>
                  <button
                    type="button"
                    className="mb-2 px-3 py-1 rounded bg-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-300"
                    onClick={() => {
                      if (formRol.permisos.length === permisosFijos.length) {
                        setFormRol(f => ({ ...f, permisos: [] }));
                      } else {
                        setFormRol(f => ({ ...f, permisos: [...permisosFijos] }));
                      }
                    }}
                  >
                    {formRol.permisos.length === permisosFijos.length ? 'Desmarcar todos' : 'Marcar todos'}
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {permisosFijos.map(p => {
                      const checked = formRol.permisos.some(sel => sel.id === p.id);
                      return (
                        <div key={p.id} className="flex items-center gap-3">
                          <button
                            type="button"
                            className={`w-10 h-8 rounded border font-semibold transition-colors ${checked ? 'bg-[#11A364] text-white border-[#11A364]' : 'bg-white text-gray-700 border-gray-300'} focus:outline-none`}
                            onClick={() => {
                              setFormRol(f => ({
                                ...f,
                                permisos: checked
                                  ? f.permisos.filter(sel => sel.id !== p.id)
                                  : [...f.permisos, p],
                              }));
                            }}
                          >
                            {checked ? '✓' : ''}
                          </button>
                          <span className="text-sm">{p.descripcion}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <span className="text-xs text-gray-500 mt-1 block">Haz clic para marcar/desmarcar permisos.</span>
              </div>
            </div>
            {errorRol && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center text-red-700">
                  <span className="material-icons mr-2">error</span>
                  <span className="font-medium">{errorRol}</span>
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 border-t pt-6 mt-6">
              <button type="button" onClick={() => { setOpenRol(false); setEditRolId(null); }} className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700">Cancelar</button>
              <button type="submit" disabled={loadingRol} className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]">
                {loadingRol ? 'Guardando...' : (editRolId ? 'Guardar Cambios' : 'Crear Rol')}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lista de Empleados */}
      {activeTab === 'empleados' && !globalError && (
        <Card className="shadow-lg border border-gray-200 rounded-xl overflow-hidden mb-8">
          <div className="bg-gray-50 border-b p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="mb-4 md:mb-0">
              <h2 className="text-xl font-bold text-gray-900">Lista de Empleados</h2>
              <p className="text-gray-600 text-sm mt-1">
                {filteredEmpleados.length} empleados registrados
              </p>
            </div>
            <div className="flex flex-col md:flex-row gap-3 md:items-center">
              <select
                className="px-4 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
                value={selectedSucursalEmpleados}
                onChange={e => {
                  setSelectedSucursalEmpleados(e.target.value);
                  setFormEmpleado(f => ({ ...f, sucursalId: e.target.value }));
                }}
              >
                <option value="">Filtrar por sucursal</option>
                {sucursales.map(s => (
                  <option key={s.id} value={s.id}>{s.nombre}</option>
                ))}
              </select>
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Buscar empleado..."
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-sm"
              />
              <Button
                className="bg-[#11A364] hover:bg-[#0e8e54] text-white font-semibold px-6 py-2 rounded-lg shadow hover:shadow-lg transition-all duration-200"
                onClick={() => {
                  setFormEmpleado({ ...initialEmpleado, sucursalId: selectedSucursalEmpleados || '' });
                  setOpenEmpleado(true);
                }}
                title="Registra un nuevo empleado. Recuerda completar todos los datos personales y de contacto."
                disabled={!selectedSucursalEmpleados}
              >
                Registrar Empleado
              </Button>
            </div>
            {errorEmpleado && (
              <div className="mt-2 text-sm text-red-600">
                {errorEmpleado}
              </div>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-100">
                <tr>
                  {/* <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th> */}
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DNI</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombres</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Apellidos</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telefono</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Direccion</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cargo</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEmpleados.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-4 text-center text-gray-500">No hay empleados registrados.</td>
                  </tr>
                ) : (
                  filteredEmpleados.map((emp) => (
                    <tr key={emp.dni}>
                      {/* <td className="px-4 py-2 whitespace-nowrap text-sm">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 font-mono border border-gray-300">
                          {emp.id}
                        </span>
                      </td> */}
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{emp.dni}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{emp.nombres}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{emp.apellidos}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{emp.telefono}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{emp.direccion}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{emp.cargo}</td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm">
                        {emp.estado === 1 || emp.estado === '1' ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#e6f9f1] text-[#11A364] border border-[#11A364]">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="#11A364" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#11A364" /></svg>
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#ffeaea] text-[#d32f2f] border border-[#d32f2f]">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="#d32f2f" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#d32f2f" /></svg>
                            Inactivo
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900 relative">
                        <EmpleadoOptionsMenu
                          onEdit={() => {
                            setOpenEmpleado(true);
                            setEditEmpleadoId(emp.id ?? null);
                            setFormEmpleado({ ...emp });
                          }}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal de creación de usuario */}
      <Dialog open={openUsuario} onOpenChange={setOpenUsuario}>
        <DialogContent className="max-w-xl w-full">
          <DialogHeader>
            <DialogTitle>Crear Usuario</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitUsuario}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de Usuario *</label>
                <input name="username" value={formUsuario.username} onChange={handleChangeUsuario} placeholder="jperez" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email (opcional)</label>
                <input name="email" type="email" value={formUsuario.email} onChange={handleChangeUsuario} placeholder="correo@ejemplo.com" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña *</label>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formUsuario.password}
                    onChange={handleChangeUsuario}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors pr-12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700 focus:outline-none"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.956 9.956 0 012.293-3.95m3.25-2.568A9.956 9.956 0 0112 5c4.477 0 8.268 2.943 9.542 7a9.973 9.973 0 01-4.293 5.03M15 12a3 3 0 11-6 0 3 3 0 016 0zm-6 0L3 21m0 0l3-3m-3 3l3-3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rol *</label>
                <select name="rolId" value={formUsuario.rolId} onChange={handleChangeUsuario} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required>
                  <option value="">Selecciona un rol</option>
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.nombre}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Empleado *</label>
                <select name="empleadoId" value={formUsuario.empleadoId} onChange={handleChangeUsuario} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required>
                  <option value="">Selecciona un empleado</option>
                  {empleados.map(e => (
                    <option key={e.id} value={e.id}>{e.nombres} {e.apellidos} ({e.dni})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
                <select name="estado" value={formUsuario.estado} onChange={handleChangeUsuario} className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required>
                  <option value="1">Activo</option>
                  <option value="0">Inactivo</option>
                </select>
              </div>
            </div>
            {errorUsuario && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center text-red-700">
                  <span className="material-icons mr-2">error</span>
                  <span className="font-medium">{errorUsuario}</span>
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 border-t pt-6 mt-6">
              <button type="button" onClick={() => setOpenUsuario(false)} className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700">Cancelar</button>
              <button type="submit" disabled={loadingUsuario} className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]">
                {loadingUsuario ? 'Guardando...' : 'Crear Usuario'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de creación de empleado */}
      <Dialog open={openEmpleado} onOpenChange={(v) => { setOpenEmpleado(v); if (!v) { setEditEmpleadoId(null); setFormEmpleado(initialEmpleado); } }}>
        <DialogContent className="max-w-2xl w-full">
          <DialogHeader>
            <DialogTitle>{editEmpleadoId ? 'Editar Empleado' : 'Crear Empleado'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmitEmpleado}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">DNI *</label>
                  <div className="relative">
                    <input
                      name="dni"
                      value={formEmpleado.dni}
                      onChange={e => {
                        // Solo permitir números y máximo 8 caracteres
                        const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 8);
                        setFormEmpleado(f => ({ ...f, dni: val }));
                      }}
                      placeholder="12345678"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      required
                      minLength={8}
                      maxLength={8}
                      pattern="[0-9]{8}"
                      title="El DNI debe tener exactamente 8 dígitos"
                    />
                    <button
                      type="button"
                      onClick={handleSearchDni}
                      disabled={loadingDni || formEmpleado.dni.length !== 8}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-blue-600 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                      title="Buscar datos por DNI"
                    >
                      {loadingDni ? (
                        <span className="animate-spin">⌛</span>
                      ) : (
                        <Search size={20} />
                      )}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Sucursal *</label>
                  <select
                    name="sucursalId"
                    value={formEmpleado.sucursalId || ''}
                    onChange={handleChangeEmpleado}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    required
                  >
                    <option value="">Selecciona una sucursal</option>
                    {sucursales.map(s => (
                      <option key={s.id} value={s.id}>{s.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nombres *</label>
                  <input name="nombres" value={formEmpleado.nombres} onChange={handleChangeEmpleado} placeholder="Juan Carlos" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Apellidos *</label>
                  <input name="apellidos" value={formEmpleado.apellidos} onChange={handleChangeEmpleado} placeholder="Pérez López" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                  <input name="telefono" value={formEmpleado.telefono} onChange={handleChangeEmpleado} placeholder="987654321" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                  <input name="direccion" value={formEmpleado.direccion} onChange={handleChangeEmpleado} placeholder="Av. Principal 123" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cargo</label>
                  <input name="cargo" value={formEmpleado.cargo} onChange={handleChangeEmpleado} placeholder="Administrador" className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Estado *</label>
                  <select name="estado" value={formEmpleado.estado} onChange={handleChangeEmpleado} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white">
                    <option value="1">Activo</option>
                    <option value="0">Inactivo</option>
                  </select>
                </div>
              </div>
            </div>
            {errorEmpleado && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center text-red-700">
                  <span className="material-icons mr-2">error</span>
                  <span className="font-medium">{errorEmpleado}</span>
                </div>
              </div>
            )}
            <div className="flex justify-end gap-2 border-t pt-6 mt-6">
              <button type="button" onClick={() => setOpenEmpleado(false)} className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700">Cancelar</button>
              <button type="submit" disabled={loadingEmpleado} className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]">
                {loadingEmpleado
                  ? 'Guardando...'
                  : formEmpleado.id
                    ? 'Guardar Cambios'
                    : 'Crear Empleado'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {/* Modal de gestión de permisos de rol */}
      {/* PermisosRolModal eliminado */}
      {/* Modal de detalles de rol (debe estar aquí para que funcione el estado global) */}
      {/* DetalleRolModal eliminado */}

      {/* Modal de cambio de contraseña */}
      <Dialog open={openPasswordModal} onOpenChange={setOpenPasswordModal}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle>Cambiar contraseña</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nueva contraseña *</label>
              <div className="relative">
                <input
                  type={showPasswordModal ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors pr-12"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(v => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700 focus:outline-none"
                  tabIndex={-1}
                  aria-label={showPasswordModal ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPasswordModal ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.956 9.956 0 012.293-3.95m3.25-2.568A9.956 9.956 0 0112 5c4.477 0 8.268 2.943 9.542 7a9.973 9.973 0 01-4.293 5.03M15 12a3 3 0 11-6 0 3 3 0 016 0zm-6 0L3 21m0 0l3-3m-3 3l3-3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirmar contraseña *</label>
              <div className="relative">
                <input
                  type={showPasswordModal ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors pr-12"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(v => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700 focus:outline-none"
                  tabIndex={-1}
                  aria-label={showPasswordModal ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPasswordModal ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.956 9.956 0 012.293-3.95m3.25-2.568A9.956 9.956 0 0112 5c4.477 0 8.268 2.943 9.542 7a9.973 9.973 0 01-4.293 5.03M15 12a3 3 0 11-6 0 3 3 0 016 0zm-6 0L3 21m0 0l3-3m-3 3l3-3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            {errorPassword && <div className="text-red-600 text-sm">{errorPassword}</div>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpenPasswordModal(false)} className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700">Cancelar</button>
              <button type="submit" disabled={loadingPassword} className="px-4 py-2 rounded bg-[#11A364] text-white hover:bg-[#0e8e54]">
                {loadingPassword ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de éxito */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>¡Éxito!</DialogTitle>
            <DialogDescription>Operación completada correctamente</DialogDescription>
          </DialogHeader>
          <div className="text-green-600 flex items-center gap-2">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span style={{fontWeight: 500}}>{successMessage}</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}


// PermisosRolModal eliminado

// Componente RoleOptionsMenu extraído fuera del componente principal
function RoleOptionsMenu({ onEdit }: { onEdit: () => void }) {
  const [open, setOpen] = useStateReact(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cerrar menú al hacer click fuera
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
        onClick={() => setOpen((v) => !v)}
        title="Opciones"
        aria-label="Opciones"
        type="button"
        style={{ zIndex: 51 }}
      >
        {/* Icono hamburguesa de 3 líneas */}
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
        <div
          style={{
            position: 'fixed',
            top: menuRef.current ? menuRef.current.getBoundingClientRect().bottom + 4 : 0,
            left: menuRef.current ? menuRef.current.getBoundingClientRect().right - 176 : 0,
            width: '176px',
            zIndex: 1000,
          }}
          className="rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 border border-gray-200"
        >
          <div className="py-1">
            <button
              className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => { setOpen(false); onEdit(); }}
            >
              {/* Ícono lápiz */}
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6.586-6.586a2 2 0 112.828 2.828L11.828 15.828a2 2 0 01-2.828 0L9 13zm-6 6h6" />
              </svg>
              Editar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Componente UserOptionsMenu para la tabla de usuarios
function UserOptionsMenu({ userId, onChangePassword }: { userId: number, onChangePassword: (id: number) => void }) {
  const [open, setOpen] = useStateReact(false);
  const menuRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  return (
    <div className="relative inline-block" ref={menuRef}>
      <button
        className="p-2 rounded-full hover:bg-gray-200 focus:outline-none"
        onClick={() => setOpen((v) => !v)}
        title="Opciones"
        aria-label="Opciones"
        type="button"
        style={{ zIndex: 51 }}
      >
        {/* Icono hamburguesa de 3 líneas */}
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open && (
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
              type="button"
              className="w-full flex items-center gap-2 text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => { setOpen(false); onChangePassword(userId); }}
            >
              {/* Ícono candado */}
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 17a2 2 0 100-4 2 2 0 000 4zm6-7V9a6 6 0 10-12 0v1a2 2 0 00-2 2v7a2 2 0 002 2h12a2 2 0 002-2v-7a2 2 0 00-2-2zm-8 0V9a4 4 0 118 0v1" />
              </svg>
              Cambiar contraseña
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
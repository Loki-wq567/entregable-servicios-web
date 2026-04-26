// Define UUID type for consistent usage
export type UUID = string;

// Language code type for user preferences
export type LanguageCode = 'en' | 'de' | 'es' | 'fr' | 'ja' | 'zh';

// Auth model representing the authentication session
export interface AuthModel {
  access_token: string;
  refresh_token?: string;
}

// User model representing the user profile
export interface UserModel {
  id?: number | string;
  username: string;
  password?: string; // Optional as we don't always retrieve passwords
  email?: string;
  first_name?: string;
  last_name?: string;
  nombres?: string; // From backend UserResponseDTO
  apellidos?: string; // From backend UserResponseDTO
  fullname?: string; // May be stored directly in metadata
  email_verified?: boolean;
  occupation?: string;
  cargo?: string; // From backend UserResponseDTO
  company_name?: string; // Using snake_case consistently
  phone?: string;
  roles?: number[]; // Array of role IDs
  pic?: string;
  language?: LanguageCode; // Maintain existing type
  is_admin?: boolean; // Added admin flag
  sucursalId?: number; // Sucursal ID (mapped from sucursal.id)
  estado?: number; // Estado del usuario
  rol?: {
    id?: number | string;
    nombre?: string;
    descripcion?: string;
    [key: string]: any;
  }; // Full rol object from backend
  sucursal?: {
    id?: number;
    nombre?: string;
    direccion?: string;
    encargado?: string;
    estado?: number;
    [key: string]: any;
  }; // Full sucursal object from backend
  empleado?: {
    id?: number | string;
    dni?: string;
    nombres?: string;
    apellidos?: string;
    telefono?: string;
    direccion?: string;
    cargo?: string;
    estado?: number;
    sucursal?: {
      id?: number;
      nombre?: string;
      direccion?: string;
      encargado?: string;
      estado?: number;
      [key: string]: any;
    };
    [key: string]: any;
  }; // Full empleado object from backend
}

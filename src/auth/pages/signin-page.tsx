import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/context/auth-context'

interface LoginFormData {
  username: string
  password: string
}

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const logoSrc = '/media/images/Maczanita/LogoMaczanita.png'

  const [formData, setFormData] = useState<LoginFormData>({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'error' | 'success'>('error')
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setMessage('')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const usernameTrimmed = formData.username.trim()
    const passwordTrimmed = formData.password.trim()

    if (!usernameTrimmed || !passwordTrimmed) {
      setMessage('Completa usuario y contraseña')
      setMessageType('error')
      return
    }

    if (usernameTrimmed.length < 3) {
      setMessage('Usuario: mínimo 3 caracteres')
      setMessageType('error')
      return
    }

    setLoading(true)
    setMessage('')

    try {
      // Usamos la función login del provider
      await login(usernameTrimmed, passwordTrimmed)

      setMessage('¡Login exitoso!')
      setMessageType('success')
      sessionStorage.setItem('showMotivation', 'true');
      setTimeout(() => navigate('/dashboard'), 500)
    } catch (err: any) {
      const errMsg = err?.message || String(err) || 'Error en el servidor'
      setMessage(errMsg)
      setMessageType('error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white px-4">
      <div className="w-full max-w-[1600px] h-screen flex flex-col md:flex-row items-center justify-center ml-48">
        {/* Panel izquierdo: oculto en móviles, visible en md+ */}
        <div className="hidden md:flex flex-1 flex-col items-center justify-center px-12 py-16 mx-auto">
          <div className="max-w-2xl w-full text-center space-y-10">
            <img
              src={logoSrc}
              alt="Logo Maczanita"
              className="mx-auto max-w-full w-[380px] sm:w-[500px] md:w-[600px] lg:w-[700px] h-auto object-contain"
              onError={(e) => {
                const img = e.target as HTMLImageElement
                img.style.display = 'none'
                img.alt = 'Logo no disponible'
              }}
            />

            <p className="text-[#11A364] font-sans text-xl sm:text-3xl whitespace-nowrap">"Calidad y confianza en cada reparación"</p>

            <div className="mt-10 max-w-lg mx-auto w-full space-y-8 text-left">
              <div className="flex items-center gap-4 ml-8 mt-4">
                <div className="flex-shrink-0">
                  <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="8" y="6" width="24" height="28" rx="2" stroke="#11A364" strokeWidth="2.5" fill="none"/>
                    <line x1="12" y1="12" x2="28" y2="12" stroke="#11A364" strokeWidth="1.5" strokeLinecap="round"/>
                    <line x1="12" y1="18" x2="28" y2="18" stroke="#11A364" strokeWidth="1.5" strokeLinecap="round"/>
                    <line x1="12" y1="24" x2="28" y2="24" stroke="#11A364" strokeWidth="1.5" strokeLinecap="round"/>
                    <line x1="12" y1="30" x2="20" y2="30" stroke="#11A364" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <p className="text-[#49454F] text-lg font-light">Registro de ventas y facturación</p>
              </div>

              <div className="flex items-center gap-4 ml-8 mt-4">
                <div className="flex-shrink-0">
                  <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="6" y="8" width="28" height="24" rx="2" stroke="#11A364" strokeWidth="2.5" fill="none"/>
                    <path d="M 10 24 L 14 18 L 18 20 L 24 12 L 30 16" stroke="#11A364" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="30" cy="16" r="3" fill="#11A364"/>
                  </svg>
                </div>
                <p className="text-[#49454F] text-lg font-light">Seguimiento de reparaciones</p>
              </div>

              <div className="flex items-center gap-4 ml-8 mt-4">
                <div className="flex-shrink-0">
                  <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="20" cy="20" r="16" stroke="#11A364" strokeWidth="2.5" fill="none"/>
                    <line x1="20" y1="20" x2="20" y2="10" stroke="#11A364" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="20" y1="20" x2="28" y2="20" stroke="#11A364" strokeWidth="2" strokeLinecap="round"/>
                    <circle cx="20" cy="20" r="2" fill="#11A364"/>
                  </svg>
                </div>
                <p className="text-[#49454F] text-lg font-light">Historial y reporte de clientes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Panel derecho */}
        <div className="flex-1 flex items-center justify-center px-6 py-16 md:py-0 mx-auto">
          <div className="w-full max-w-xl bg-[#11A364] rounded-[100px] p-12 sm:p-16 md:p-20 shadow-2xl">
            <h1 className="text-white font-sans text-3xl sm:text-4xl font-extrabold text-center">¡Bienvenido(a)!</h1>
            <p className="text-white/90 text-base mt-4 text-center">Ingresa tus credenciales para continuar</p>


            <form onSubmit={handleSubmit} className="mt-10 w-full" noValidate>
              <div className="mb-8">
                <label htmlFor="username" className="block text-white font-semibold mb-3 text-lg">Usuario</label>
                <div className="relative">
                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Ingresa tu usuario"
                    value={formData.username}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="username"
                    className="w-full px-6 py-4 rounded-xl border border-white/30 bg-white/95 text-lg outline-none focus:ring-4 focus:ring-white/20"
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                    <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                  </span>
                </div>
              </div>

              <div className="mb-10">
                <label htmlFor="password" className="block text-white font-semibold mb-3 text-lg">Contraseña</label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Ingresa tu contraseña"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={loading}
                    autoComplete="current-password"
                    className="w-full px-6 py-4 rounded-xl border border-white/30 bg-white/95 text-lg outline-none focus:ring-4 focus:ring-white/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 p-1"
                  >
                    {showPassword ? (
                      <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 sm:py-5 bg-white text-[#11A364] font-extrabold rounded-xl text-lg transition-colors hover:bg-gray-100 disabled:opacity-60"
              >
                {loading ? 'Cargando...' : 'Iniciar sesión'}
              </button>
            </form>

            <div className="mt-4 min-h-[28px] w-full" aria-live="polite" aria-atomic="true">
              {message && (
                <div
                  className={`mx-auto text-center px-4 py-3 rounded-md mt-2 ${messageType === 'success' ? 'text-white border border-white/30 bg-white/10' : 'text-yellow-400 border border-yellow-400/30 bg-yellow-400/10'}`}
                >
                  {message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
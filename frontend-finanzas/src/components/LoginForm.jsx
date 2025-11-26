// src/components/LoginForm.jsx
import { useState, useEffect } from 'react'
import { auth, googleProvider } from '../firebase'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult
} from 'firebase/auth'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { FaPiggyBank, FaEye, FaGoogle } from 'react-icons/fa'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)
  const navigate = useNavigate()

  // Manejar el resultado del redirect de Google
  useEffect(() => {
    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth)
        
        if (result) {
          const user = result.user
          
          // Registrar usuario en la base de datos
          await axios.post('http://localhost:4000/usuarios', {
            uid_firebase: user.uid,
            nombre: user.displayName || '',
            correo: user.email
          })

          alert('¡Bienvenido!')
          navigate('/dashboard')
        }
      } catch (error) {
        console.error('Error en redirect de Google:', error)
        alert(`Error al procesar login: ${error.message}`)
      }
    }

    handleRedirectResult()
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      let userCredential
      if (isRegistering) {
        userCredential = await createUserWithEmailAndPassword(auth, email, password)
      } else {
        userCredential = await signInWithEmailAndPassword(auth, email, password)
      }

      const user = userCredential.user

      await axios.post('http://localhost:4000/usuarios', {
        uid_firebase: user.uid,
        nombre: user.displayName || '',
        correo: user.email
      })

      alert(`${isRegistering ? 'Registrado' : 'Bienvenido'} correctamente`)
      navigate('/dashboard')
    } catch (error) {
      console.error('Error en la autenticación:', error)
      alert(`Error en la autenticación: ${error.code} - ${error.message}`)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      // Registrar usuario en la base de datos
      await axios.post('http://localhost:4000/usuarios', {
        uid_firebase: user.uid,
        nombre: user.displayName || '',
        correo: user.email
      })

      alert('¡Bienvenido!')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error en autenticación con Google:', error)
      
      if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
        return // No mostrar error si el usuario canceló
      }
      
      let errorMessage = 'Error al iniciar sesión con Google'
      
      if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Google Sign-In no está habilitado correctamente en Firebase Console. Verifica la configuración en Authentication > Sign-in method > Google.'
      } else if (error.code === 'auth/unauthorized-domain') {
        errorMessage = 'Dominio no autorizado. Agrega localhost en Firebase Console > Authentication > Settings > Authorized domains.'
      } else if (error.message) {
        errorMessage = error.message
      }
      
      alert(errorMessage)
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          {/* Header */}
          <div className="login-header">
            <div className="login-icon">
              <FaPiggyBank />
            </div>
            <h2 className="login-title">
              {isRegistering ? 'Crear cuenta' : '¡Bienvenido!'}
            </h2>
            <p className="login-subtitle">
              {isRegistering
                ? 'Regístrate para empezar a controlar tus finanzas'
                : 'Inicia sesión o crea tu cuenta para gestionar tus finanzas'}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">Correo electrónico</label>
              <input
                type="email"
                className="form-input"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onMouseDown={() => setShowPassword(true)}
                  onMouseUp={() => setShowPassword(false)}
                  onMouseLeave={() => setShowPassword(false)}
                >
                  <FaEye />
                </button>
              </div>
            </div>

            <button type="submit" className="btn-login-primary">
              {isRegistering ? 'Crear cuenta' : 'Iniciar sesión'}
            </button>
          </form>

          {/* Divider */}
          {/* 
          <div className="login-divider">
            <hr />
            <span>o</span>
            <hr />
          </div>
          */}

          {/* Google Button */}
          {/*
          <button
            type="button"
            className="btn-google"
            onClick={handleGoogleLogin}
          >
            <FaGoogle className="google-icon" />
            Continuar con Google
          </button>
          */}

          {/* Toggle Register/Login */}
          <div className="login-footer">
            <button
              className="btn-link"
              onClick={() => setIsRegistering(!isRegistering)}
            >
              {isRegistering ? '¿Ya tienes una cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem 1rem;
          position: relative;
          overflow: hidden;
        }

        .login-page::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(rgba(30, 41, 59, 0.85), rgba(30, 41, 59, 0.85)),
                      url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1600&q=80') center/cover no-repeat;
          z-index: 0;
        }

        .login-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 360px;
        }

        .login-card {
          background: #FFFFFF;
          border-radius: 20px;
          box-shadow: 0 12px 36px rgba(0, 0, 0, 0.22);
          padding: 1.25rem;
          width: 100%;
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .login-icon {
          width: 52px;
          height: 52px;
          margin: 0 auto 1.25rem;
          background: linear-gradient(135deg, #3B82F6, #2563EB);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 1.4rem;
        }

        .login-title {
          font-size: 1.35rem;
          font-weight: 700;
          color: #1F2937;
          margin: 0 0 0.35rem 0;
        }

        .login-subtitle {
          font-size: 0.9rem;
          color: #6B7280;
          margin: 0;
        }

        .login-form {
          margin-bottom: 1.5rem;
        }

        .form-group {
          margin-bottom: 0.9rem;
        }

        .form-label {
          display: block;
          font-size: 0.875rem;
          font-weight: 600;
          color: #1F2937;
          margin-bottom: 0.5rem;
        }

        .form-input {
          width: 100%;
          padding: 0.55rem 0.8rem;
          border: 1.5px solid #E5E7EB;
          border-radius: 10px;
          font-size: 0.875rem;
          color: #1F2937;
          background: #FFFFFF;
          transition: all 0.2s;
        }

        .form-input:focus {
          outline: none;
          border-color: #3B82F6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .password-input-wrapper {
          position: relative;
        }

        .password-toggle {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: #6B7280;
          cursor: pointer;
          padding: 0.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: color 0.2s;
        }

        .password-toggle:hover {
          color: #3B82F6;
        }

        .btn-login-primary {
          width: 100%;
          padding: 0.65rem 0.9rem;
          background: #3B82F6;
          border: none;
          border-radius: 12px;
          color: white;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 0.35rem;
        }

        .btn-login-primary:hover {
          background: #2563EB;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .login-divider {
          display: flex;
          align-items: center;
          margin: 1rem 0;
          gap: 1rem;
        }

        .login-divider hr {
          flex: 1;
          border: none;
          border-top: 1px solid #E5E7EB;
          margin: 0;
        }

        .login-divider span {
          color: #6B7280;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .btn-google {
          width: 100%;
          padding: 0.65rem 0.9rem;
          background: #FFFFFF;
          border: 1.5px solid #E5E7EB;
          border-radius: 12px;
          color: #1F2937;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .btn-google:hover {
          background: #F8FAFC;
          border-color: #CBD5E1;
          transform: translateY(-1px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
        }

        .google-icon {
          font-size: 0.95rem;
          color: #4285F4;
        }

        .login-footer {
          margin-top: 1.5rem;
          text-align: center;
        }

        .btn-link {
          background: none;
          border: none;
          color: #3B82F6;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          padding: 0.5rem;
          transition: color 0.2s;
        }

        .btn-link:hover {
          color: #2563EB;
          text-decoration: underline;
        }

        @media (max-width: 768px) {
          .login-card {
            padding: 1.1rem 1rem;
            border-radius: 20px;
          }

          .login-icon {
            width: 48px;
            height: 48px;
            font-size: 1.35rem;
          }

          .login-title {
            font-size: 1.25rem;
          }
        }

        /* Extra-compact for very small devices */
        @media (max-width: 360px) {
          .login-container { max-width: 320px; }
          .login-card { padding: 0.85rem 0.85rem; border-radius: 16px; }
          .login-icon { width: 42px; height: 42px; font-size: 1.1rem; border-radius: 14px; margin-bottom: 0.75rem; }
          .login-title { font-size: 1.1rem; margin-bottom: 0.25rem; }
          .login-subtitle { font-size: 0.8rem; }
          .form-group { margin-bottom: 0.65rem; }
          .form-label { font-size: 0.8rem; margin-bottom: 0.35rem; }
          .form-input { padding: 0.5rem 0.7rem; font-size: 0.8rem; border-radius: 8px; }
          .password-toggle { right: 0.5rem; }
          .btn-login-primary { padding: 0.55rem 0.8rem; font-size: 0.85rem; border-radius: 10px; }
          .login-divider { margin: 0.75rem 0; gap: 0.75rem; }
          .btn-google { padding: 0.55rem 0.8rem; font-size: 0.825rem; border-radius: 10px; }
          .btn-link { font-size: 0.8rem; }
        }
      `}</style>
    </div>
  )
}

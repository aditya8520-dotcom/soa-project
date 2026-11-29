
import { useEffect, useState } from 'react'
import {
  Zap, Mail, Lock, User, Eye, EyeOff,
  ArrowRight, ShieldCheck
} from 'lucide-react'

import { loginUser, registerUser } from './services/authService'
import { getErrorMessage } from './services/api'
import Dashboard from './components/Dashboard'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem('token')
  )

  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const handleUnauthorized = () => {
      setIsAuthenticated(false)
      setError('Your session has expired. Please sign in again.')
    }
    window.addEventListener('voltgrid:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('voltgrid:unauthorized', handleUnauthorized)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    setMessage('')
    setError('')

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (!trimmedEmail) {
      setError('Please enter a valid email address.')
      return
    }

    if (!/\S+@\S+\.\S+/.test(trimmedEmail)) {
      setError('Please enter a valid email address format (e.g., name@domain.com).')
      return
    }

    if (isRegister && !trimmedName) {
      setError('Please enter your full name.')
      return
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.')
      return
    }

    setLoading(true)

    try {
      if (isRegister) {
        await registerUser(trimmedName, trimmedEmail, password)

        setMessage('Registration successful! Please sign in with your credentials.')
        setIsRegister(false)
        setName('')
        setPassword('')
      } else {
        const data = await loginUser(trimmedEmail, password)

        if (!data || !data.token) {
          throw new Error('Login response does not contain an authentication token.')
        }

        localStorage.setItem('token', data.token)
        localStorage.setItem('email', trimmedEmail)

        try {
          const base64Payload = data.token
            .split('.')[1]
            .replace(/-/g, '+')
            .replace(/_/g, '/')

          const payload = JSON.parse(
            atob(base64Payload + '='.repeat((4 - base64Payload.length % 4) % 4))
          )

          const role = (payload.role || 'USER').toUpperCase()
          localStorage.setItem('role', role)
        } catch {
          localStorage.setItem('role', 'USER')
        }

        setMessage('Welcome to VoltGrid!')
        setIsAuthenticated(true)
      }
    } catch (err) {
      if (!isRegister) {
        localStorage.removeItem('token')
      }
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('email')
    localStorage.removeItem('role')

    setIsAuthenticated(false)
    setIsRegister(false)
    setMessage('You have successfully logged out.')
    setError('')
    setPassword('')
  }

  if (isAuthenticated) {
    return <Dashboard onLogout={handleLogout} />
  }

  return (
    <div className="page-container">
      <div className="auth-card">

        <section className="brand-panel">
          <div className="brand-logo">
            <div className="logo-icon">
              <Zap size={27} fill="currentColor" />
            </div>
            <span>VoltGrid</span>
          </div>

          <div className="brand-content">
            <span className="brand-label">
              SMART EV CHARGING PLATFORM
            </span>

            <h1>
              Power Your Journey.
              <br />
              <span>Charge Smarter.</span>
            </h1>

            <p>
              Experience intelligent EV charging.
              Discover stations, monitor energy consumption
              and manage every charging session in one place.
            </p>

            <div className="brand-features">
              <div className="feature">
                <Zap size={20} />
                <span>Smart Charging</span>
              </div>

              <div className="feature">
                <ShieldCheck size={20} />
                <span>Secure Platform</span>
              </div>
            </div>
          </div>

          <div className="brand-footer">
            © 2026 VoltGrid. Smart Energy. Smart Mobility.
          </div>
        </section>

        <section className="form-panel">
          <div className="form-content">

            <div className="mobile-logo">
              <Zap size={25} />
              <span>VoltGrid</span>
            </div>

            <span className="form-label">
              {isRegister ? 'GET STARTED' : 'WELCOME BACK'}
            </span>

            <h2>
              {isRegister ? 'Create Account' : 'Sign in to VoltGrid'}
            </h2>

            <p className="form-description">
              {isRegister
                ? 'Create your account and start charging smarter.'
                : 'Enter your details to access your account.'}
            </p>

            {message && (
              <div className="success-message">{message}</div>
            )}

            {error && (
              <div className="error-message">{error}</div>
            )}

            <form onSubmit={handleSubmit}>

              {isRegister && (
                <div className="input-group">
                  <label>Full Name</label>
                  <div className="input-wrapper">
                    <User size={19} />
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="input-group">
                <label>Email Address</label>
                <div className="input-wrapper">
                  <Mail size={19} />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Password</label>
                <div className="input-wrapper">
                  <Lock size={19} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      isRegister ? 'new-password' : 'current-password'
                    }
                    required
                  />

                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading
                  ? 'Please wait...'
                  : isRegister
                    ? 'Create Account'
                    : 'Sign In'}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            <div className="switch-form">
              {isRegister
                ? 'Already have an account?'
                : "Don't have an account?"}

              <button
                onClick={() => {
                  setIsRegister(!isRegister)
                  setShowPassword(false)
                  setMessage('')
                  setError('')
                }}
              >
                {isRegister ? 'Sign In' : 'Create Account'}
              </button>
            </div>

            <div className="secure-note">
              <ShieldCheck size={16} />
              Secure EV charging management
            </div>

          </div>
        </section>
      </div>
    </div>
  )
}

export default App

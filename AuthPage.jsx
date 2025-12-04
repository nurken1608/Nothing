import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const existingEmailsMock = ['jannur@example.com', 'Daulet@tandashoes.com']

const AuthPage = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState('email') // email, password, code, register
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [checking, setChecking] = useState(false)
  const [error, setError] = useState('')
  const [codeDigits, setCodeDigits] = useState(['', '', '', ''])
  const codeRefs = [useRef(null), useRef(null), useRef(null), useRef(null)]

  const [registrationData, setRegistrationData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
    dob: '',
    receiveEmails: false,
    agreeTerms: false
  })

  const resetErrors = () => setError('')

  const handleEmailSubmit = async (e) => {
    e.preventDefault()
    resetErrors()
    setChecking(true)
    try {
      // BACKEND: Check if the user exists. POST /api/auth/check-email
      // Payload: { email }
      //  { exists: true/false }
      await new Promise(resolve => setTimeout(resolve, 600))
      const exists = existingEmailsMock.includes(email.toLowerCase())

      if (exists) {
        setStep('password')
      } else {
        setStep('register')
      }
    } finally {
      setChecking(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    resetErrors()
    setChecking(true)
    try {
      // BACKEND: Verify password. Expected endpoint: POST /api/auth/check-password
      // Payload: { email, password }
      // validate password, send 4-digit code to email, return { success: true } on success
      await new Promise(resolve => setTimeout(resolve, 600))

      if (!password || password.length < 4) {
        setError('Please enter a valid password.')
        return
      }
      setStep('code')
    } finally {
      setChecking(false)
    }
  }

  const handleCodeChange = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return
    const updated = [...codeDigits]
    updated[index] = value
    setCodeDigits(updated)
    if (value && index < codeRefs.length - 1) {
      codeRefs[index + 1].current?.focus()
    }
  }

  const handleCodeSubmit = async (e) => {
    e.preventDefault()
    resetErrors()
    const code = codeDigits.join('')
    if (code.length !== 4) {
      setError('Enter the 4-digit code sent to your email.')
      return
    }
    setChecking(true)
    try {
      // BACKEND: Verify code. Expected endpoint: POST /api/auth/verify-code
      // Payload: { email, code }
      // Backend should: validate code, return { verified: true, user: { id, email, firstName, lastName } }
      await new Promise(resolve => setTimeout(resolve, 600))
      
      // Save user data to localStorage (replace with actual backend response)
      const mockUser = {
        id: 1,
        email: email,
        firstName: 'Nurken',
        lastName: 'Muratbayev'
      }
      localStorage.setItem('authUser', JSON.stringify(mockUser))
      window.dispatchEvent(new Event('authStatusChanged'))
      
      navigate('/account')
    } finally {
      setChecking(false)
    }
  }

  const handleRegistrationChange = (e) => {
    const { name, value, type, checked } = e.target
    setRegistrationData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleRegistrationSubmit = async (e) => {
    e.preventDefault()
    resetErrors()

    if (registrationData.password !== registrationData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (!registrationData.agreeTerms) {
      setError('You must agree to the Privacy Policy and Terms.')
      return
    }

    setChecking(true)
    try {
      // BACKEND: Create user. Expected endpoint: POST /api/auth/register
      // Payload: { name, surname, password, dob, receiveEmails, agreeTerms }
      // create user, send welcome email, return { created: true }
      await new Promise(resolve => setTimeout(resolve, 600))

      alert('Account created! Please sign in.')
      setStep('email')
    } finally {
      setChecking(false)
    }
  }

  const renderEmailStep = () => (
    <form onSubmit={handleEmailSubmit} className="space-y-6">
      <p className="text-gray-600">Enter your email to join us or sign in.</p>
      <div>
        <label className="block text-sm font-semibold mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
          placeholder="you@example.com"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-black text-white py-3 rounded-full font-semibold hover:bg-gray-800 transition"
        disabled={checking}
      >
        {checking ? 'Checking...' : 'Continue'}
      </button>
    </form>
  )

  const renderPasswordStep = () => (
    <form onSubmit={handlePasswordSubmit} className="space-y-6">
      <p className="text-gray-600">Welcome back, {email}. Enter your password to continue.</p>
      <div>
        <label className="block text-sm font-semibold mb-1">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
        />
      </div>
      <button
        type="submit"
        className="w-full bg-black text-white py-3 rounded-full font-semibold hover:bg-gray-800 transition"
        disabled={checking}
      >
        {checking ? 'Verifying...' : 'Sign In'}
      </button>
      <button
        type="button"
        className="w-full text-sm text-gray-500 underline"
        onClick={() => setStep('email')}
      >
        Use a different email
      </button>
    </form>
  )

  const renderCodeStep = () => (
    <form onSubmit={handleCodeSubmit} className="space-y-6">
      <p className="text-gray-600">We sent a 4-digit code to {email}. Enter it below.</p>
      <div className="flex justify-between gap-4">
        {codeDigits.map((digit, index) => (
          <input
            key={index}
            ref={codeRefs[index]}
            maxLength={1}
            value={digit}
            onChange={(e) => handleCodeChange(index, e.target.value)}
            className="w-16 h-16 text-center text-2xl border border-gray-300 rounded focus:outline-none focus:border-black"
          />
        ))}
      </div>
      <button
        type="submit"
        className="w-full bg-black text-white py-3 rounded-full font-semibold hover:bg-gray-800 transition"
        disabled={checking}
      >
        {checking ? 'Verifying...' : 'Verify'}
      </button>
    </form>
  )

  const renderRegistrationStep = () => (
    <form onSubmit={handleRegistrationSubmit} className="space-y-6">
      <p className="text-gray-600">Now let's make you a TandaShoes Member.</p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-1">First Name</label>
          <input
            type="text"
            name="firstName"
            value={registrationData.firstName}
            onChange={handleRegistrationChange}
            required
            className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Last Name</label>
          <input
            type="text"
            name="lastName"
            value={registrationData.lastName}
            onChange={handleRegistrationChange}
            required
            className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
          />
        </div>
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">Password</label>
        <input
          type="password"
          name="password"
          value={registrationData.password}
          onChange={handleRegistrationChange}
          required
          className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">Confirm Password</label>
        <input
          type="password"
          name="confirmPassword"
          value={registrationData.confirmPassword}
          onChange={handleRegistrationChange}
          required
          className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold mb-1">Date of Birth</label>
        <input
          type="date"
          name="dob"
          value={registrationData.dob}
          onChange={handleRegistrationChange}
          required
          className="w-full border border-gray-300 rounded px-4 py-3 focus:outline-none focus:border-black"
        />
      </div>
      <div className="space-y-3">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="receiveEmails"
            checked={registrationData.receiveEmails}
            onChange={handleRegistrationChange}
            className="mt-1"
          />
          Sign up for emails to get updates from TandaShoes...
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="agreeTerms"
            checked={registrationData.agreeTerms}
            onChange={handleRegistrationChange}
            className="mt-1"
            required
          />
          I agree to TandaShoes Privacy Policy and Terms of Use.
        </label>
      </div>
      <button
        type="submit"
        className="w-full bg-black text-white py-3 rounded-full font-semibold hover:bg-gray-800 transition"
        disabled={checking}
      >
        {checking ? 'Creating...' : 'Create Account'}
      </button>
      <button
        type="button"
        className="w-full text-sm text-gray-500 underline"
        onClick={() => setStep('email')}
      >
        Back to Sign In
      </button>
    </form>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-24 px-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-lg p-10 space-y-10">
        <div className="text-center space-y-4">
          <Link to="/" className="text-3xl font-bold tracking-wide ">TANDA SHOES</Link>
          <h1 className="text-2xl font-semibold">
            {step === 'register' ? 'Join TandaShoes' : 'Sign In'}
          </h1>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {step === 'email' && renderEmailStep()}
        {step === 'password' && renderPasswordStep()}
        {step === 'code' && renderCodeStep()}
        {step === 'register' && renderRegistrationStep()}
      </div>
    </div>
  )
}

export default AuthPage


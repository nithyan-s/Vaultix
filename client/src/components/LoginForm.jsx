import { useState } from 'react'
import storage from '../storage/storage.js'

function LoginForm({ onUnlock, error, setError }) {
  const [masterPassword, setMasterPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isCreatingVault, setIsCreatingVault] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Check if vault exists on component mount
  useState(() => {
    const checkVaultExists = async () => {
      try {
        const exists = await storage.vaultExists('default')
        setIsCreatingVault(!exists)
      } catch (err) {
        console.error('Error checking vault:', err)
        setIsCreatingVault(true)
      }
    }
    checkVaultExists()
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!masterPassword) {
      setError('Please enter a master password')
      return
    }

    if (isCreatingVault) {
      if (masterPassword.length < 8) {
        setError('Master password must be at least 8 characters long')
        return
      }

      if (masterPassword !== confirmPassword) {
        setError('Passwords do not match')
        return
      }
    }

    setIsLoading(true)
    
    try {
      await onUnlock(masterPassword, isCreatingVault)
    } catch (err) {
      // Error is handled by parent component
    } finally {
      setIsLoading(false)
    }
  }

  const toggleVaultMode = async () => {
    try {
      const exists = await storage.vaultExists('default')
      setIsCreatingVault(!exists)
      setMasterPassword('')
      setConfirmPassword('')
      setError('')
    } catch (err) {
      setError('Error checking vault status')
    }
  }

  return (
    <div className="form-container">
      <h2 className="text-center mb-4">
        {isCreatingVault ? '🔐 Create Your Vault' : '🔓 Unlock Your Vault'}
      </h2>
      
      <p className="text-center mb-4" style={{ color: '#6b7280', fontSize: '0.9rem' }}>
        {isCreatingVault 
          ? 'Create a secure master password to protect your credentials' 
          : 'Enter your master password to access your vault'
        }
      </p>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="masterPassword">
            Master Password
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              id="masterPassword"
              className={`form-input ${error ? 'error' : ''}`}
              value={masterPassword}
              onChange={(e) => setMasterPassword(e.target.value)}
              placeholder="Enter your master password"
              autoComplete={isCreatingVault ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '0.75rem',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: '#6b7280',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
        </div>

        {isCreatingVault && (
          <div className="form-group">
            <label htmlFor="confirmPassword">
              Confirm Master Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              id="confirmPassword"
              className={`form-input ${error ? 'error' : ''}`}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your master password"
              autoComplete="new-password"
            />
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary btn-full"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="spinner" style={{ width: '1rem', height: '1rem' }}></div>
              Processing...
            </>
          ) : (
            isCreatingVault ? '🔐 Create Vault' : '🔓 Unlock Vault'
          )}
        </button>
      </form>

      <div className="text-center mt-4">
        <button
          type="button"
          onClick={toggleVaultMode}
          className="btn btn-secondary"
          style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}
        >
          {isCreatingVault ? 'Already have a vault? Sign In' : 'Need to create a vault? Sign Up'}
        </button>
      </div>

      {isCreatingVault && (
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          background: '#f0f9ff', 
          border: '1px solid #bae6fd',
          borderRadius: '8px',
          fontSize: '0.9rem',
          color: '#0369a1'
        }}>
          <strong>💡 Security Tips:</strong>
          <ul style={{ margin: '0.5rem 0 0 1rem', paddingLeft: '1rem' }}>
            <li>Use a strong, unique master password</li>
            <li>Your vault is encrypted and stored locally</li>
            <li>Make sure to remember your master password - it cannot be recovered</li>
          </ul>
        </div>
      )}
    </div>
  )
}

export default LoginForm
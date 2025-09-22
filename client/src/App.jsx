import { useState, useEffect } from 'react'
import './App.css'
import VaultManager from './core/VaultManager.js'
import LoginForm from './components/LoginForm.jsx'
import Dashboard from './components/Dashboard.jsx'
import LoadingSpinner from './components/LoadingSpinner.jsx'

function App() {
  const [vaultManager] = useState(new VaultManager())
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  // Handle vault unlock
  const handleUnlock = async (masterPassword, isNewVault = false) => {
    setIsLoading(true)
    setError('')
    
    try {
      if (isNewVault) {
        await vaultManager.createVault(masterPassword)
      } else {
        await vaultManager.unlockVault(masterPassword)
      }
      setIsUnlocked(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle vault lock
  const handleLock = () => {
    vaultManager.lockVault()
    setIsUnlocked(false)
    setError('')
  }

  // Auto-update unlock status
  useEffect(() => {
    const checkLockStatus = () => {
      if (vaultManager.isUnlocked !== isUnlocked) {
        setIsUnlocked(vaultManager.isUnlocked)
      }
    }

    const interval = setInterval(checkLockStatus, 1000)
    return () => clearInterval(interval)
  }, [vaultManager.isUnlocked, isUnlocked])

  if (isLoading) {
    return <LoadingSpinner message="Processing..." />
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔐 Vaultix</h1>
        <p>Personal Password Manager</p>
      </header>

      <main className="app-main">
        {!isUnlocked ? (
          <LoginForm 
            onUnlock={handleUnlock}
            error={error}
            setError={setError}
          />
        ) : (
          <Dashboard 
            vaultManager={vaultManager}
            onLock={handleLock}
          />
        )}
      </main>
    </div>
  )
}

export default App

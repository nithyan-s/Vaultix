import { useState, useEffect } from 'react'
import CredentialList from './CredentialList.jsx'
import CredentialForm from './CredentialForm.jsx'
import PasswordGenerator from './PasswordGenerator.jsx'
import ImportExport from './ImportExport.jsx'
import VaultStats from './VaultStats.jsx'

function Dashboard({ vaultManager, onLock }) {
  const [activeTab, setActiveTab] = useState('credentials')
  const [searchQuery, setSearchQuery] = useState('')
  const [credentials, setCredentials] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [showCredentialForm, setShowCredentialForm] = useState(false)
  const [editingCredential, setEditingCredential] = useState(null)

  // Load credentials
  const loadCredentials = () => {
    try {
      const creds = vaultManager.searchCredentials(searchQuery)
      setCredentials(creds)
    } catch (error) {
      console.error('Error loading credentials:', error)
    }
  }

  // Load credentials on mount and when search changes
  useEffect(() => {
    loadCredentials()
  }, [searchQuery])

  // Handle credential save
  const handleCredentialSave = async (credentialData) => {
    setIsLoading(true)
    try {
      if (editingCredential) {
        await vaultManager.updateCredential(editingCredential.id, credentialData)
      } else {
        await vaultManager.addCredential(credentialData)
      }
      loadCredentials()
      setShowCredentialForm(false)
      setEditingCredential(null)
    } catch (error) {
      console.error('Error saving credential:', error)
      alert('Error saving credential: ' + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle credential edit
  const handleCredentialEdit = (credential) => {
    setEditingCredential(credential)
    setShowCredentialForm(true)
    setActiveTab('credentials')
  }

  // Handle credential delete
  const handleCredentialDelete = async (credentialId) => {
    if (!confirm('Are you sure you want to delete this credential?')) {
      return
    }

    setIsLoading(true)
    try {
      await vaultManager.deleteCredential(credentialId)
      loadCredentials()
    } catch (error) {
      console.error('Error deleting credential:', error)
      alert('Error deleting credential: ' + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  // Handle new credential
  const handleNewCredential = () => {
    setEditingCredential(null)
    setShowCredentialForm(true)
    setActiveTab('credentials')
  }

  const tabs = [
    { id: 'credentials', label: '🔑 Credentials', count: credentials.length },
    { id: 'generator', label: '🎲 Generator' },
    { id: 'import-export', label: '📤 Import/Export' },
    { id: 'stats', label: '📊 Statistics' }
  ]

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2 className="dashboard-title">
          Password Vault
        </h2>
        <div className="dashboard-actions">
          <button
            onClick={handleNewCredential}
            className="btn btn-success"
          >
            ➕ Add Credential
          </button>
          <button
            onClick={onLock}
            className="btn btn-secondary"
          >
            🔒 Lock Vault
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ 
        borderBottom: '1px solid #e5e7eb',
        background: '#f9fafb'
      }}>
        <div style={{ 
          display: 'flex',
          gap: '0',
          padding: '0 2rem',
          overflowX: 'auto'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: activeTab === tab.id ? 'white' : 'transparent',
                border: 'none',
                padding: '1rem 1.5rem',
                borderBottom: activeTab === tab.id ? '2px solid #667eea' : '2px solid transparent',
                color: activeTab === tab.id ? '#667eea' : '#6b7280',
                fontWeight: activeTab === tab.id ? '600' : '400',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s'
              }}
            >
              {tab.label}
              {tab.count !== undefined && (
                <span style={{
                  background: activeTab === tab.id ? '#667eea' : '#6b7280',
                  color: 'white',
                  borderRadius: '12px',
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.8rem',
                  marginLeft: '0.5rem'
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard-content">
        {/* Credentials Tab */}
        {activeTab === 'credentials' && (
          <div>
            {/* Search Bar */}
            <div className="search-container">
              <input
                type="text"
                placeholder="Search credentials..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Credential Form Modal */}
            {showCredentialForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <div className="modal-header">
                    <h3 className="modal-title">
                      {editingCredential ? 'Edit Credential' : 'Add New Credential'}
                    </h3>
                    <button
                      className="modal-close"
                      onClick={() => {
                        setShowCredentialForm(false)
                        setEditingCredential(null)
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  <CredentialForm
                    credential={editingCredential}
                    onSave={handleCredentialSave}
                    onCancel={() => {
                      setShowCredentialForm(false)
                      setEditingCredential(null)
                    }}
                    vaultManager={vaultManager}
                    isLoading={isLoading}
                  />
                </div>
              </div>
            )}

            {/* Credentials List */}
            <CredentialList
              credentials={credentials}
              onEdit={handleCredentialEdit}
              onDelete={handleCredentialDelete}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Password Generator Tab */}
        {activeTab === 'generator' && (
          <PasswordGenerator vaultManager={vaultManager} />
        )}

        {/* Import/Export Tab */}
        {activeTab === 'import-export' && (
          <ImportExport 
            vaultManager={vaultManager}
            onCredentialsImported={loadCredentials}
          />
        )}

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <VaultStats vaultManager={vaultManager} />
        )}
      </div>
    </div>
  )
}

export default Dashboard
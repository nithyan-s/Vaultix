import { useState, useEffect } from 'react'

function VaultStats({ vaultManager }) {
  const [stats, setStats] = useState(null)
  const [duplicatePasswords, setDuplicatePasswords] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = () => {
    try {
      setIsLoading(true)
      const vaultStats = vaultManager.getVaultStats()
      const duplicates = vaultManager.findDuplicatePasswords()
      
      setStats(vaultStats)
      setDuplicatePasswords(duplicates)
    } catch (error) {
      console.error('Error loading stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading statistics...</p>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="text-center" style={{ padding: '2rem', color: '#6b7280' }}>
        <p>Unable to load vault statistics</p>
      </div>
    )
  }

  const StatCard = ({ title, value, icon, color = '#667eea', subtitle }) => (
    <div style={{
      background: 'white',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      padding: '1.5rem',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{icon}</div>
      <div style={{ fontSize: '2rem', fontWeight: '700', color, marginBottom: '0.25rem' }}>
        {value}
      </div>
      <div style={{ fontWeight: '600', color: '#374151', marginBottom: '0.25rem' }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
          {subtitle}
        </div>
      )}
    </div>
  )

  const securityScore = stats.totalCredentials > 0 
    ? Math.round(((stats.totalCredentials - stats.withoutPasswords - stats.duplicatePasswords) / stats.totalCredentials) * 100)
    : 100

  return (
    <div>
      <h3>📊 Vault Statistics</h3>
      
      {/* Overview Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <StatCard
          title="Total Credentials"
          value={stats.totalCredentials}
          icon="🔐"
          color="#667eea"
        />
        <StatCard
          title="Favorites"
          value={stats.favoriteCredentials}
          icon="⭐"
          color="#f59e0b"
        />
        <StatCard
          title="Recently Added"
          value={stats.recentlyAdded}
          icon="🆕"
          color="#10b981"
          subtitle="Last 30 days"
        />
        <StatCard
          title="Recently Modified"
          value={stats.recentlyModified}
          icon="✏️"
          color="#8b5cf6"
          subtitle="Last 30 days"
        />
      </div>

      {/* Security Overview */}
      <div style={{
        background: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1.5rem',
        marginBottom: '2rem'
      }}>
        <h4 style={{ margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          🛡️ Security Overview
        </h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Security Score */}
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: `conic-gradient(${securityScore >= 80 ? '#10b981' : securityScore >= 60 ? '#f59e0b' : '#ef4444'} ${securityScore * 3.6}deg, #e5e7eb 0deg)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto',
                position: 'relative'
              }}>
                <div style={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '50%',
                  background: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column'
                }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#374151' }}>
                    {securityScore}%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                    Security Score
                  </div>
                </div>
              </div>
            </div>
            
            <div style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.9rem' }}>
              {securityScore >= 80 && '🟢 Excellent security'}
              {securityScore >= 60 && securityScore < 80 && '🟡 Good security'}
              {securityScore < 60 && '🔴 Needs improvement'}
            </div>
          </div>

          {/* Security Issues */}
          <div>
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span>Credentials without passwords:</span>
                <span style={{ 
                  fontWeight: '600', 
                  color: stats.withoutPasswords > 0 ? '#ef4444' : '#10b981' 
                }}>
                  {stats.withoutPasswords}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>Duplicate passwords:</span>
                <span style={{ 
                  fontWeight: '600', 
                  color: stats.duplicatePasswords > 0 ? '#ef4444' : '#10b981' 
                }}>
                  {stats.duplicatePasswords}
                </span>
              </div>
            </div>

            {(stats.withoutPasswords > 0 || stats.duplicatePasswords > 0) && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                padding: '0.75rem',
                fontSize: '0.9rem',
                color: '#dc2626'
              }}>
                <strong>⚠️ Security Recommendations:</strong>
                <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.5rem' }}>
                  {stats.withoutPasswords > 0 && (
                    <li>Add passwords to {stats.withoutPasswords} credential(s)</li>
                  )}
                  {stats.duplicatePasswords > 0 && (
                    <li>Update {stats.duplicatePasswords} credential(s) with unique passwords</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Duplicate Passwords */}
      {duplicatePasswords.length > 0 && (
        <div style={{
          background: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '1.5rem',
          marginBottom: '2rem'
        }}>
          <h4 style={{ margin: '0 0 1rem 0', color: '#ef4444' }}>
            ⚠️ Credentials with Duplicate Passwords
          </h4>
          
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            {duplicatePasswords.map(credential => (
              <div key={credential.id} style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '6px',
                padding: '0.75rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#dc2626' }}>
                    {credential.title || 'Untitled'}
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                    {credential.username}
                  </div>
                </div>
                <div style={{ fontSize: '0.8rem', color: '#dc2626' }}>
                  Duplicate password
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vault Information */}
      <div style={{
        background: 'white',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '1.5rem'
      }}>
        <h4 style={{ margin: '0 0 1rem 0' }}>ℹ️ Vault Information</h4>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '0.5rem 2rem', fontSize: '0.9rem' }}>
          <span style={{ fontWeight: '600', color: '#374151' }}>Created:</span>
          <span style={{ color: '#6b7280' }}>
            {new Date(stats.created).toLocaleDateString()} at {new Date(stats.created).toLocaleTimeString()}
          </span>
          
          <span style={{ fontWeight: '600', color: '#374151' }}>Last Modified:</span>
          <span style={{ color: '#6b7280' }}>
            {new Date(stats.lastModified).toLocaleDateString()} at {new Date(stats.lastModified).toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Refresh Button */}
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button
          onClick={loadStats}
          className="btn btn-secondary"
        >
          🔄 Refresh Statistics
        </button>
      </div>
    </div>
  )
}

export default VaultStats
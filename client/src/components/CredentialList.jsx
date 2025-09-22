import { useState } from 'react'

function CredentialList({ credentials, onEdit, onDelete, isLoading }) {
  const [visiblePasswords, setVisiblePasswords] = useState(new Set())
  const [copiedField, setCopiedField] = useState(null)

  // Toggle password visibility
  const togglePasswordVisibility = (credentialId) => {
    const newVisible = new Set(visiblePasswords)
    if (newVisible.has(credentialId)) {
      newVisible.delete(credentialId)
    } else {
      newVisible.add(credentialId)
    }
    setVisiblePasswords(newVisible)
  }

  // Copy to clipboard
  const copyToClipboard = async (text, fieldName) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(fieldName)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  // Format URL for display
  const formatUrl = (url) => {
    if (!url) return ''
    try {
      const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`)
      return urlObj.hostname
    } catch {
      return url
    }
  }

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading credentials...</p>
      </div>
    )
  }

  if (credentials.length === 0) {
    return (
      <div className="text-center" style={{ padding: '3rem 1rem', color: '#6b7280' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
        <h3 style={{ margin: '0 0 0.5rem 0', color: '#374151' }}>No credentials found</h3>
        <p style={{ margin: 0 }}>Add your first credential to get started</p>
      </div>
    )
  }

  return (
    <div className="credentials-container">
      {credentials.map(credential => (
        <div key={credential.id} className="credential-card">
          <div className="credential-header">
            <div>
              <h3 className="credential-title">
                {credential.favorite && '⭐ '}
                {credential.title || 'Untitled'}
              </h3>
              {credential.url && (
                <p className="credential-url">
                  🌐 {formatUrl(credential.url)}
                </p>
              )}
            </div>
            <div className="credential-actions">
              <button
                onClick={() => onEdit(credential)}
                className="btn btn-secondary"
                style={{ padding: '0.5rem', fontSize: '0.9rem' }}
                title="Edit credential"
              >
                ✏️
              </button>
              <button
                onClick={() => onDelete(credential.id)}
                className="btn btn-danger"
                style={{ padding: '0.5rem', fontSize: '0.9rem' }}
                title="Delete credential"
              >
                🗑️
              </button>
            </div>
          </div>

          <div className="credential-info">
            {credential.username && (
              <>
                <span className="credential-label">Username:</span>
                <div className="password-field">
                  <span className="credential-value">{credential.username}</span>
                  <button
                    onClick={() => copyToClipboard(credential.username, `username-${credential.id}`)}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                    title="Copy username"
                  >
                    {copiedField === `username-${credential.id}` ? '✓' : '📋'}
                  </button>
                </div>
              </>
            )}

            {credential.password && (
              <>
                <span className="credential-label">Password:</span>
                <div className="password-field">
                  <span className="credential-value">
                    {visiblePasswords.has(credential.id) 
                      ? credential.password 
                      : '••••••••••••'
                    }
                  </span>
                  <button
                    onClick={() => togglePasswordVisibility(credential.id)}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                    title={visiblePasswords.has(credential.id) ? 'Hide password' : 'Show password'}
                  >
                    {visiblePasswords.has(credential.id) ? '👁️‍🗨️' : '👁️'}
                  </button>
                  <button
                    onClick={() => copyToClipboard(credential.password, `password-${credential.id}`)}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                    title="Copy password"
                  >
                    {copiedField === `password-${credential.id}` ? '✓' : '📋'}
                  </button>
                </div>
              </>
            )}

            {credential.url && (
              <>
                <span className="credential-label">URL:</span>
                <div className="password-field">
                  <a 
                    href={credential.url.startsWith('http') ? credential.url : `https://${credential.url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="credential-value"
                    style={{ textDecoration: 'none', color: '#667eea' }}
                  >
                    {credential.url}
                  </a>
                  <button
                    onClick={() => copyToClipboard(credential.url, `url-${credential.id}`)}
                    className="btn btn-secondary"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                    title="Copy URL"
                  >
                    {copiedField === `url-${credential.id}` ? '✓' : '📋'}
                  </button>
                </div>
              </>
            )}

            {credential.notes && (
              <>
                <span className="credential-label">Notes:</span>
                <span className="credential-value" style={{ whiteSpace: 'pre-line' }}>
                  {credential.notes}
                </span>
              </>
            )}

            {credential.tags && credential.tags.length > 0 && (
              <>
                <span className="credential-label">Tags:</span>
                <div className="credential-value">
                  {credential.tags.map(tag => (
                    <span
                      key={tag}
                      style={{
                        background: '#e0e7ff',
                        color: '#3730a3',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '12px',
                        fontSize: '0.8rem',
                        marginRight: '0.5rem',
                        display: 'inline-block'
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Metadata */}
          <div style={{ 
            marginTop: '1rem', 
            paddingTop: '1rem', 
            borderTop: '1px solid #f3f4f6',
            fontSize: '0.8rem',
            color: '#9ca3af'
          }}>
            <div>Created: {new Date(credential.created).toLocaleDateString()}</div>
            {credential.lastModified !== credential.created && (
              <div>Modified: {new Date(credential.lastModified).toLocaleDateString()}</div>
            )}
            {credential.lastUsed && (
              <div>Last used: {new Date(credential.lastUsed).toLocaleDateString()}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default CredentialList
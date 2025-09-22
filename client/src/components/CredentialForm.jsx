import { useState, useEffect } from 'react'
import passwordGenerator from '../utils/passwordGenerator.js'

function CredentialForm({ credential, onSave, onCancel, isLoading }) {
  const [formData, setFormData] = useState({
    title: '',
    username: '',
    password: '',
    url: '',
    notes: '',
    tags: [],
    favorite: false
  })
  const [tagInput, setTagInput] = useState('')
  const [showPasswordGenerator, setShowPasswordGenerator] = useState(false)
  const [generatedPassword, setGeneratedPassword] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(null)
  const [showPassword, setShowPassword] = useState(false)

  // Initialize form data
  useEffect(() => {
    if (credential) {
      setFormData({
        title: credential.title || '',
        username: credential.username || '',
        password: credential.password || '',
        url: credential.url || '',
        notes: credential.notes || '',
        tags: credential.tags || [],
        favorite: credential.favorite || false
      })
    }
  }, [credential])

  // Check password strength when password changes
  useEffect(() => {
    if (formData.password) {
      const strength = passwordGenerator.checkStrength(formData.password)
      setPasswordStrength(strength)
    } else {
      setPasswordStrength(null)
    }
  }, [formData.password])

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.title.trim()) {
      alert('Please enter a title for this credential')
      return
    }

    onSave(formData)
  }

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }

  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const generatePassword = async () => {
    try {
      const password = await passwordGenerator.generate({
        length: 16,
        lowercase: true,
        uppercase: true,
        numbers: true,
        symbols: true,
        excludeAmbiguous: true
      })
      setGeneratedPassword(password)
      setShowPasswordGenerator(true)
    } catch (error) {
      console.error('Error generating password:', error)
      alert('Error generating password: ' + error.message)
    }
  }

  const useGeneratedPassword = () => {
    handleInputChange('password', generatedPassword)
    setShowPasswordGenerator(false)
    setGeneratedPassword('')
  }

  const getStrengthColor = (level) => {
    switch (level) {
      case 'Very Strong': return '#10b981'
      case 'Strong': return '#059669'
      case 'Moderate': return '#f59e0b'
      case 'Weak': return '#ef4444'
      case 'Very Weak': return '#dc2626'
      default: return '#6b7280'
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="title">Title *</label>
        <input
          type="text"
          id="title"
          className="form-input"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="e.g., Gmail, Facebook, Work Account"
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="username">Username / Email</label>
        <input
          type="text"
          id="username"
          className="form-input"
          value={formData.username}
          onChange={(e) => handleInputChange('username', e.target.value)}
          placeholder="Enter username or email"
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            className="form-input"
            value={formData.password}
            onChange={(e) => handleInputChange('password', e.target.value)}
            placeholder="Enter password"
            style={{ paddingRight: '6rem' }}
          />
          <div style={{
            position: 'absolute',
            right: '0.5rem',
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            gap: '0.25rem'
          }}>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="btn btn-secondary"
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? '👁️‍🗨️' : '👁️'}
            </button>
            <button
              type="button"
              onClick={generatePassword}
              className="btn btn-primary"
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
              title="Generate password"
            >
              🎲
            </button>
          </div>
        </div>
        
        {/* Password Strength Indicator */}
        {passwordStrength && (
          <div style={{ marginTop: '0.5rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem'
            }}>
              <span>Strength:</span>
              <span style={{ 
                color: getStrengthColor(passwordStrength.level),
                fontWeight: '600'
              }}>
                {passwordStrength.level}
              </span>
              <div style={{
                flex: 1,
                height: '4px',
                background: '#e5e7eb',
                borderRadius: '2px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${(passwordStrength.score / 7) * 100}%`,
                  height: '100%',
                  background: getStrengthColor(passwordStrength.level),
                  transition: 'width 0.3s'
                }}></div>
              </div>
            </div>
            {passwordStrength.feedback.length > 0 && (
              <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.25rem' }}>
                {passwordStrength.feedback.join(', ')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Password Generator Modal */}
      {showPasswordGenerator && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1001
        }}>
          <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h4>Generated Password</h4>
            <div style={{
              background: '#f9fafb',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1rem',
              fontFamily: 'monospace',
              wordBreak: 'break-all'
            }}>
              {generatedPassword}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowPasswordGenerator(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={useGeneratedPassword}
                className="btn btn-primary"
              >
                Use Password
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="form-group">
        <label htmlFor="url">Website URL</label>
        <input
          type="url"
          id="url"
          className="form-input"
          value={formData.url}
          onChange={(e) => handleInputChange('url', e.target.value)}
          placeholder="https://example.com"
        />
      </div>

      <div className="form-group">
        <label htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          className="form-input"
          value={formData.notes}
          onChange={(e) => handleInputChange('notes', e.target.value)}
          placeholder="Additional notes or information"
          rows="3"
          style={{ resize: 'vertical' }}
        />
      </div>

      <div className="form-group">
        <label htmlFor="tags">Tags</label>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <input
            type="text"
            id="tags"
            className="form-input"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Add a tag"
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addTag()
              }
            }}
            style={{ flex: 1 }}
          />
          <button
            type="button"
            onClick={addTag}
            className="btn btn-secondary"
          >
            Add
          </button>
        </div>
        
        {formData.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {formData.tags.map(tag => (
              <span
                key={tag}
                style={{
                  background: '#e0e7ff',
                  color: '#3730a3',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#3730a3',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    padding: 0
                  }}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="form-group">
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <input
            type="checkbox"
            checked={formData.favorite}
            onChange={(e) => handleInputChange('favorite', e.target.checked)}
          />
          Mark as favorite
        </label>
      </div>

      <div className="modal-footer">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <div className="spinner" style={{ width: '1rem', height: '1rem' }}></div>
              Saving...
            </>
          ) : (
            credential ? 'Update' : 'Save'
          )}
        </button>
      </div>
    </form>
  )
}

export default CredentialForm
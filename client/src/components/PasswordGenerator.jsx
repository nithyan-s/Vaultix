import { useState } from 'react'
import passwordGenerator from '../utils/passwordGenerator.js'

function PasswordGenerator() {
  const [options, setOptions] = useState({
    length: 16,
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
    excludeChars: '',
    requireChars: ''
  })
  const [generatedPassword, setGeneratedPassword] = useState('')
  const [passwordStrength, setPasswordStrength] = useState(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [copiedPassword, setCopiedPassword] = useState(false)
  const [showPassphrase, setShowPassphrase] = useState(false)
  const [passphraseOptions, setPassphraseOptions] = useState({
    wordCount: 4,
    separator: '-',
    capitalize: false,
    includeNumbers: false
  })
  const [generatedPassphrase, setGeneratedPassphrase] = useState('')

  const handleOptionChange = (option, value) => {
    setOptions(prev => ({
      ...prev,
      [option]: value
    }))
  }

  const handlePassphraseOptionChange = (option, value) => {
    setPassphraseOptions(prev => ({
      ...prev,
      [option]: value
    }))
  }

  const generatePassword = async () => {
    setIsGenerating(true)
    try {
      const password = await passwordGenerator.generate(options)
      setGeneratedPassword(password)
      
      const strength = passwordGenerator.checkStrength(password)
      setPasswordStrength(strength)
    } catch (error) {
      console.error('Error generating password:', error)
      alert('Error generating password: ' + error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const generatePassphrase = async () => {
    setIsGenerating(true)
    try {
      const passphrase = await passwordGenerator.generatePassphrase(passphraseOptions)
      setGeneratedPassphrase(passphrase)
    } catch (error) {
      console.error('Error generating passphrase:', error)
      alert('Error generating passphrase: ' + error.message)
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedPassword(true)
      setTimeout(() => setCopiedPassword(false), 2000)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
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
    <div>
      <h3>Password Generator</h3>
      
      {/* Toggle between password and passphrase */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          background: '#f3f4f6',
          borderRadius: '8px',
          padding: '0.25rem'
        }}>
          <button
            onClick={() => setShowPassphrase(false)}
            style={{
              flex: 1,
              padding: '0.5rem 1rem',
              border: 'none',
              borderRadius: '6px',
              background: !showPassphrase ? 'white' : 'transparent',
              color: !showPassphrase ? '#374151' : '#6b7280',
              fontWeight: !showPassphrase ? '600' : '400',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            🔐 Password
          </button>
          <button
            onClick={() => setShowPassphrase(true)}
            style={{
              flex: 1,
              padding: '0.5rem 1rem',
              border: 'none',
              borderRadius: '6px',
              background: showPassphrase ? 'white' : 'transparent',
              color: showPassphrase ? '#374151' : '#6b7280',
              fontWeight: showPassphrase ? '600' : '400',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            📝 Passphrase
          </button>
        </div>
      </div>

      {!showPassphrase ? (
        /* Password Generator */
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* Options */}
            <div>
              <h4>Options</h4>
              
              <div className="form-group">
                <label>Length: {options.length}</label>
                <input
                  type="range"
                  min="4"
                  max="128"
                  value={options.length}
                  onChange={(e) => handleOptionChange('length', parseInt(e.target.value))}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#6b7280' }}>
                  <span>4</span>
                  <span>128</span>
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={options.lowercase}
                    onChange={(e) => handleOptionChange('lowercase', e.target.checked)}
                  />
                  Lowercase letters (a-z)
                </label>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={options.uppercase}
                    onChange={(e) => handleOptionChange('uppercase', e.target.checked)}
                  />
                  Uppercase letters (A-Z)
                </label>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={options.numbers}
                    onChange={(e) => handleOptionChange('numbers', e.target.checked)}
                  />
                  Numbers (0-9)
                </label>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={options.symbols}
                    onChange={(e) => handleOptionChange('symbols', e.target.checked)}
                  />
                  Symbols (!@#$%^&*)
                </label>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={options.excludeAmbiguous}
                    onChange={(e) => handleOptionChange('excludeAmbiguous', e.target.checked)}
                  />
                  Exclude ambiguous characters (il1Lo0O)
                </label>
              </div>

              <div className="form-group">
                <label>Exclude characters:</label>
                <input
                  type="text"
                  className="form-input"
                  value={options.excludeChars}
                  onChange={(e) => handleOptionChange('excludeChars', e.target.value)}
                  placeholder="Characters to exclude"
                />
              </div>

              <div className="form-group">
                <label>Required characters:</label>
                <input
                  type="text"
                  className="form-input"
                  value={options.requireChars}
                  onChange={(e) => handleOptionChange('requireChars', e.target.value)}
                  placeholder="Characters that must be included"
                />
              </div>

              <button
                onClick={generatePassword}
                className="btn btn-primary btn-full"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <div className="spinner" style={{ width: '1rem', height: '1rem' }}></div>
                    Generating...
                  </>
                ) : (
                  '🎲 Generate Password'
                )}
              </button>
            </div>

            {/* Generated Password */}
            <div>
              <h4>Generated Password</h4>
              
              {generatedPassword && (
                <div>
                  <div style={{
                    background: '#f9fafb',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1rem',
                    fontFamily: 'monospace',
                    fontSize: '1.1rem',
                    wordBreak: 'break-all',
                    lineHeight: '1.5'
                  }}>
                    {generatedPassword}
                  </div>

                  <button
                    onClick={() => copyToClipboard(generatedPassword)}
                    className="btn btn-success btn-full"
                    style={{ marginBottom: '1rem' }}
                  >
                    {copiedPassword ? '✓ Copied!' : '📋 Copy to Clipboard'}
                  </button>

                  {passwordStrength && (
                    <div>
                      <h5>Password Strength</h5>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        marginBottom: '0.5rem'
                      }}>
                        <span style={{ fontWeight: '600' }}>Strength:</span>
                        <span style={{ 
                          color: getStrengthColor(passwordStrength.level),
                          fontWeight: '600'
                        }}>
                          {passwordStrength.level}
                        </span>
                        <div style={{
                          flex: 1,
                          height: '6px',
                          background: '#e5e7eb',
                          borderRadius: '3px',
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
                      
                      <div style={{
                        background: '#f0f9ff',
                        border: '1px solid #bae6fd',
                        borderRadius: '6px',
                        padding: '0.75rem',
                        fontSize: '0.9rem'
                      }}>
                        <strong>Feedback:</strong>
                        <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.5rem' }}>
                          {passwordStrength.feedback.map((tip, index) => (
                            <li key={index}>{tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Passphrase Generator */
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
            {/* Passphrase Options */}
            <div>
              <h4>Passphrase Options</h4>
              
              <div className="form-group">
                <label>Number of words: {passphraseOptions.wordCount}</label>
                <input
                  type="range"
                  min="2"
                  max="10"
                  value={passphraseOptions.wordCount}
                  onChange={(e) => handlePassphraseOptionChange('wordCount', parseInt(e.target.value))}
                  style={{ width: '100%' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#6b7280' }}>
                  <span>2</span>
                  <span>10</span>
                </div>
              </div>

              <div className="form-group">
                <label>Word separator:</label>
                <select
                  className="form-input"
                  value={passphraseOptions.separator}
                  onChange={(e) => handlePassphraseOptionChange('separator', e.target.value)}
                >
                  <option value="-">Hyphen (-)</option>
                  <option value="_">Underscore (_)</option>
                  <option value=".">Period (.)</option>
                  <option value=" ">Space ( )</option>
                  <option value="">No separator</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={passphraseOptions.capitalize}
                    onChange={(e) => handlePassphraseOptionChange('capitalize', e.target.checked)}
                  />
                  Capitalize first letter of each word
                </label>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    checked={passphraseOptions.includeNumbers}
                    onChange={(e) => handlePassphraseOptionChange('includeNumbers', e.target.checked)}
                  />
                  Include numbers at the end
                </label>
              </div>

              <button
                onClick={generatePassphrase}
                className="btn btn-primary btn-full"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <div className="spinner" style={{ width: '1rem', height: '1rem' }}></div>
                    Generating...
                  </>
                ) : (
                  '📝 Generate Passphrase'
                )}
              </button>
            </div>

            {/* Generated Passphrase */}
            <div>
              <h4>Generated Passphrase</h4>
              
              {generatedPassphrase && (
                <div>
                  <div style={{
                    background: '#f9fafb',
                    border: '2px solid #e5e7eb',
                    borderRadius: '8px',
                    padding: '1rem',
                    marginBottom: '1rem',
                    fontFamily: 'monospace',
                    fontSize: '1.1rem',
                    wordBreak: 'break-all',
                    lineHeight: '1.5'
                  }}>
                    {generatedPassphrase}
                  </div>

                  <button
                    onClick={() => copyToClipboard(generatedPassphrase)}
                    className="btn btn-success btn-full"
                    style={{ marginBottom: '1rem' }}
                  >
                    {copiedPassword ? '✓ Copied!' : '📋 Copy to Clipboard'}
                  </button>

                  <div style={{
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '6px',
                    padding: '0.75rem',
                    fontSize: '0.9rem'
                  }}>
                    <strong>💡 Tip:</strong> Passphrases are easier to remember and can be very secure when long enough. 
                    This passphrase has {generatedPassphrase.length} characters.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PasswordGenerator
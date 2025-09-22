import { useState } from 'react'

function ImportExport({ vaultManager, onCredentialsImported }) {
  const [importText, setImportText] = useState('')
  const [isImporting, setIsImporting] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [importResult, setImportResult] = useState(null)
  const [exportedData, setExportedData] = useState('')

  const handleImport = async () => {
    if (!importText.trim()) {
      alert('Please paste your data to import')
      return
    }

    setIsImporting(true)
    setImportResult(null)

    try {
      const importedCount = await vaultManager.importCredentials(importText)
      setImportResult({
        success: true,
        count: importedCount,
        message: `Successfully imported ${importedCount} credential(s)`
      })
      setImportText('')
      onCredentialsImported()
    } catch (error) {
      console.error('Import error:', error)
      setImportResult({
        success: false,
        message: `Import failed: ${error.message}`
      })
    } finally {
      setIsImporting(false)
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    
    try {
      const csvData = vaultManager.exportCredentials()
      setExportedData(csvData)
    } catch (error) {
      console.error('Export error:', error)
      alert('Export failed: ' + error.message)
    } finally {
      setIsExporting(false)
    }
  }

  const downloadExport = () => {
    const blob = new Blob([exportedData], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `vaultix-export-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  }

  const copyExportToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(exportedData)
      alert('Export data copied to clipboard')
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  return (
    <div>
      <h3>Import & Export</h3>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        {/* Import Section */}
        <div>
          <h4>📥 Import Credentials</h4>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Import passwords from CSV files or text. Supported formats include exports from 
            browsers, password managers, or manual CSV with columns: Title, Username, Password, URL, Notes.
          </p>

          <div className="form-group">
            <label htmlFor="importData">Paste your data:</label>
            <textarea
              id="importData"
              className="form-input"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Paste CSV data or text here...&#10;&#10;Example CSV format:&#10;Title,Username,Password,URL,Notes&#10;Gmail,user@gmail.com,secretpass,https://gmail.com,Personal email&#10;Facebook,myusername,password123,https://facebook.com,Social media"
              rows="8"
              style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '0.9rem' }}
            />
          </div>

          {importResult && (
            <div className={importResult.success ? 'success-message' : 'error-message'}>
              {importResult.message}
            </div>
          )}

          <button
            onClick={handleImport}
            className="btn btn-primary btn-full"
            disabled={isImporting || !importText.trim()}
          >
            {isImporting ? (
              <>
                <div className="spinner" style={{ width: '1rem', height: '1rem' }}></div>
                Importing...
              </>
            ) : (
              '📥 Import Credentials'
            )}
          </button>

          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '8px',
            fontSize: '0.9rem'
          }}>
            <strong>💡 Import Tips:</strong>
            <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.5rem' }}>
              <li>CSV format: Title,Username,Password,URL,Notes</li>
              <li>First row should contain column headers</li>
              <li>Fields can be in any order</li>
              <li>Duplicate entries will be imported as separate credentials</li>
              <li>Empty rows will be skipped</li>
            </ul>
          </div>
        </div>

        {/* Export Section */}
        <div>
          <h4>📤 Export Credentials</h4>
          <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
            Export all your credentials to CSV format for backup or migration to another password manager.
          </p>

          <button
            onClick={handleExport}
            className="btn btn-primary btn-full"
            disabled={isExporting}
            style={{ marginBottom: '1rem' }}
          >
            {isExporting ? (
              <>
                <div className="spinner" style={{ width: '1rem', height: '1rem' }}></div>
                Exporting...
              </>
            ) : (
              '📤 Export All Credentials'
            )}
          </button>

          {exportedData && (
            <div>
              <div className="form-group">
                <label>Exported Data (CSV):</label>
                <textarea
                  className="form-input"
                  value={exportedData}
                  readOnly
                  rows="8"
                  style={{ 
                    resize: 'vertical', 
                    fontFamily: 'monospace', 
                    fontSize: '0.8rem',
                    background: '#f9fafb'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={downloadExport}
                  className="btn btn-success"
                  style={{ flex: 1 }}
                >
                  💾 Download File
                </button>
                <button
                  onClick={copyExportToClipboard}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  📋 Copy to Clipboard
                </button>
              </div>
            </div>
          )}

          <div style={{
            marginTop: '1.5rem',
            padding: '1rem',
            background: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '8px',
            fontSize: '0.9rem'
          }}>
            <strong>⚠️ Security Warning:</strong>
            <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.5rem' }}>
              <li>Exported data contains your passwords in plain text</li>
              <li>Store exported files securely</li>
              <li>Delete exported files after use</li>
              <li>Avoid sending exported data over unsecured channels</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Sample Import Format */}
      <div style={{ marginTop: '3rem' }}>
        <h4>📋 Sample Import Format</h4>
        <div style={{
          background: '#f9fafb',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
          padding: '1rem',
          fontFamily: 'monospace',
          fontSize: '0.9rem',
          overflow: 'auto'
        }}>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
{`Title,Username,Password,URL,Notes
Gmail,john.doe@gmail.com,SecurePass123!,https://gmail.com,Personal email account
Facebook,johndoe,MyFb@2024,https://facebook.com,Social media account
Work VPN,john.doe,VpnPass456,https://company.com/vpn,Company VPN access
Bank Account,johndoe123,Bank$ecure789,https://mybank.com,Online banking`}
          </pre>
        </div>
        
        <button
          onClick={() => setImportText(`Title,Username,Password,URL,Notes
Gmail,john.doe@gmail.com,SecurePass123!,https://gmail.com,Personal email account
Facebook,johndoe,MyFb@2024,https://facebook.com,Social media account
Work VPN,john.doe,VpnPass456,https://company.com/vpn,Company VPN access
Bank Account,johndoe123,Bank$ecure789,https://mybank.com,Online banking`)}
          className="btn btn-secondary"
          style={{ marginTop: '0.5rem' }}
        >
          📝 Use Sample Data
        </button>
      </div>
    </div>
  )
}

export default ImportExport
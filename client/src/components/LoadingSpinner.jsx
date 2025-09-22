function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p style={{ color: '#6b7280', margin: 0 }}>{message}</p>
    </div>
  )
}

export default LoadingSpinner
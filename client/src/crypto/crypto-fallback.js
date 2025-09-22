/**
 * Fallback crypto implementation using Web Crypto API
 * For environments where WebAssembly is not available
 */

class FallbackCrypto {
  constructor() {
    this.isReady = true; // Web Crypto API is usually available
  }

  async init() {
    // No initialization needed for Web Crypto API
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error('Web Crypto API not available');
    }
  }

  /**
   * Derive encryption key using PBKDF2 (fallback for Argon2)
   */
  async deriveKey(masterPassword, salt) {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(masterPassword);
    
    // Import password as key
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveBits', 'deriveKey']
    );

    // Derive key using PBKDF2
    const key = await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000, // High iteration count for security
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );

    // Export key as raw bytes
    const keyBuffer = await window.crypto.subtle.exportKey('raw', key);
    return new Uint8Array(keyBuffer);
  }

  /**
   * Generate random salt
   */
  generateSalt() {
    return window.crypto.getRandomValues(new Uint8Array(32));
  }

  /**
   * Generate random nonce for AES-GCM
   */
  generateNonce() {
    return window.crypto.getRandomValues(new Uint8Array(12)); // AES-GCM uses 12-byte nonce
  }

  /**
   * Encrypt using AES-GCM (fallback for XChaCha20)
   */
  encrypt(plaintext, key, nonce) {
    return this.encryptAsync(plaintext, key, nonce);
  }

  async encryptAsync(plaintext, key, nonce) {
    if (typeof plaintext === 'string') {
      plaintext = new TextEncoder().encode(plaintext);
    }

    // Import key for AES-GCM
    const cryptoKey = await window.crypto.subtle.importKey(
      'raw',
      key,
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    );

    // Encrypt data
    const encrypted = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: nonce
      },
      cryptoKey,
      plaintext
    );

    return new Uint8Array(encrypted);
  }

  /**
   * Decrypt using AES-GCM
   */
  decrypt(ciphertext, key, nonce) {
    return this.decryptAsync(ciphertext, key, nonce);
  }

  async decryptAsync(ciphertext, key, nonce) {
    // Import key for AES-GCM
    const cryptoKey = await window.crypto.subtle.importKey(
      'raw',
      key,
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    );

    // Decrypt data
    const decrypted = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: nonce
      },
      cryptoKey,
      ciphertext
    );

    return new Uint8Array(decrypted);
  }

  /**
   * Hash using SHA-256
   */
  hash(data) {
    return this.hashAsync(data);
  }

  async hashAsync(data) {
    if (typeof data === 'string') {
      data = new TextEncoder().encode(data);
    }
    
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    return new Uint8Array(hashBuffer);
  }

  /**
   * Constant time comparison (basic implementation)
   */
  constantTimeEqual(a, b) {
    if (a.length !== b.length) return false;
    
    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a[i] ^ b[i];
    }
    return result === 0;
  }

  /**
   * Generate random bytes
   */
  randomBytes(length) {
    return window.crypto.getRandomValues(new Uint8Array(length));
  }

  /**
   * Convert to base64
   */
  toBase64(bytes) {
    return btoa(String.fromCharCode(...bytes));
  }

  /**
   * Convert from base64
   */
  fromBase64(base64) {
    return new Uint8Array(atob(base64).split('').map(c => c.charCodeAt(0)));
  }

  /**
   * Convert to string
   */
  toString(bytes) {
    return new TextDecoder().decode(bytes);
  }

  /**
   * Convert from string
   */
  fromString(str) {
    return new TextEncoder().encode(str);
  }
}

export default FallbackCrypto;
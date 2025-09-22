/**
 * Alternative crypto utilities with dynamic imports
 * for better WebAssembly handling in Vite
 */

class CryptoUtils {
  constructor() {
    this.isReady = false;
    this.sodium = null;
    this.argon2 = null;
  }

  /**
   * Initialize crypto libraries with dynamic imports
   */
  async init() {
    if (!this.isReady) {
      try {
        // Dynamic import for libsodium
        const sodiumModule = await import('libsodium-wrappers');
        await sodiumModule.default.ready;
        this.sodium = sodiumModule.default;

        // Dynamic import for argon2
        this.argon2 = await import('argon2-browser');
        
        this.isReady = true;
      } catch (error) {
        console.error('Failed to initialize crypto libraries:', error);
        throw new Error('Crypto initialization failed');
      }
    }
  }

  /**
   * Derive encryption key from master password using Argon2id
   */
  async deriveKey(masterPassword, salt) {
    await this.init();
    
    const result = await this.argon2.hash({
      pass: masterPassword,
      salt: salt,
      time: 3,        // iterations
      mem: 65536,     // memory in KB (64MB)
      hashLen: 32,    // output length in bytes
      parallelism: 1, // degree of parallelism
      type: this.argon2.ArgonType.Argon2id
    });

    return new Uint8Array(result.hash);
  }

  /**
   * Generate a random salt
   */
  generateSalt() {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.randombytes_buf(32);
  }

  /**
   * Generate a random nonce for XChaCha20
   */
  generateNonce() {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.randombytes_buf(this.sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES);
  }

  /**
   * Encrypt data using XChaCha20-Poly1305
   */
  encrypt(plaintext, key, nonce, additionalData = null) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    
    if (typeof plaintext === 'string') {
      plaintext = this.sodium.from_string(plaintext);
    }

    return this.sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(
      plaintext,
      additionalData,
      null,
      nonce,
      key
    );
  }

  /**
   * Decrypt data using XChaCha20-Poly1305
   */
  decrypt(ciphertext, key, nonce, additionalData = null) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    
    return this.sodium.crypto_aead_xchacha20poly1305_ietf_decrypt(
      null,
      ciphertext,
      additionalData,
      nonce,
      key
    );
  }

  /**
   * Hash data using BLAKE2b
   */
  hash(data) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    
    if (typeof data === 'string') {
      data = this.sodium.from_string(data);
    }
    return this.sodium.crypto_generichash(32, data);
  }

  /**
   * Securely compare two values in constant time
   */
  constantTimeEqual(a, b) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.memcmp(a, b);
  }

  /**
   * Generate random bytes
   */
  randomBytes(length) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.randombytes_buf(length);
  }

  /**
   * Convert Uint8Array to base64 string
   */
  toBase64(bytes) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.to_base64(bytes);
  }

  /**
   * Convert base64 string to Uint8Array
   */
  fromBase64(base64) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.from_base64(base64);
  }

  /**
   * Convert Uint8Array to string
   */
  toString(bytes) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.to_string(bytes);
  }

  /**
   * Convert string to Uint8Array
   */
  fromString(str) {
    if (!this.sodium) throw new Error('Crypto not initialized');
    return this.sodium.from_string(str);
  }
}

export default new CryptoUtils();
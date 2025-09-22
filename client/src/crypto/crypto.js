import _sodium from 'libsodium-wrappers';
import * as argon2 from 'argon2-browser';

/**
 * Cryptographic utilities for the password manager
 * Uses XChaCha20-Poly1305 for authenticated encryption
 * and Argon2id for key derivation
 */

class CryptoUtils {
  constructor() {
    this.isReady = false;
    this.sodium = null;
  }

  /**
   * Initialize sodium library
   */
  async init() {
    if (!this.isReady) {
      await _sodium.ready;
      this.sodium = _sodium;
      this.isReady = true;
    }
  }

  /**
   * Derive encryption key from master password using Argon2id
   * @param {string} masterPassword - The master password
   * @param {Uint8Array} salt - Salt for key derivation (32 bytes)
   * @returns {Promise<Uint8Array>} - Derived encryption key (32 bytes)
   */
  async deriveKey(masterPassword, salt) {
    await this.init();
    
    const result = await argon2.hash({
      pass: masterPassword,
      salt: salt,
      time: 3,        // iterations
      mem: 65536,     // memory in KB (64MB)
      hashLen: 32,    // output length in bytes
      parallelism: 1, // degree of parallelism
      type: argon2.ArgonType.Argon2id
    });

    return new Uint8Array(result.hash);
  }

  /**
   * Generate a random salt
   * @returns {Uint8Array} - Random salt (32 bytes)
   */
  generateSalt() {
    return this.sodium.randombytes_buf(32);
  }

  /**
   * Generate a random nonce for XChaCha20
   * @returns {Uint8Array} - Random nonce (24 bytes)
   */
  generateNonce() {
    return this.sodium.randombytes_buf(this.sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES);
  }

  /**
   * Encrypt data using XChaCha20-Poly1305
   * @param {string|Uint8Array} plaintext - Data to encrypt
   * @param {Uint8Array} key - Encryption key (32 bytes)
   * @param {Uint8Array} nonce - Nonce (24 bytes)
   * @param {Uint8Array} additionalData - Optional additional authenticated data
   * @returns {Uint8Array} - Encrypted data with authentication tag
   */
  encrypt(plaintext, key, nonce, additionalData = null) {
    if (typeof plaintext === 'string') {
      plaintext = this.sodium.from_string(plaintext);
    }

    return this.sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(
      plaintext,
      additionalData,
      null, // secret nonce (not used)
      nonce,
      key
    );
  }

  /**
   * Decrypt data using XChaCha20-Poly1305
   * @param {Uint8Array} ciphertext - Encrypted data with authentication tag
   * @param {Uint8Array} key - Encryption key (32 bytes)
   * @param {Uint8Array} nonce - Nonce (24 bytes)
   * @param {Uint8Array} additionalData - Optional additional authenticated data
   * @returns {Uint8Array} - Decrypted data
   */
  decrypt(ciphertext, key, nonce, additionalData = null) {
    return this.sodium.crypto_aead_xchacha20poly1305_ietf_decrypt(
      null, // secret nonce (not used)
      ciphertext,
      additionalData,
      nonce,
      key
    );
  }

  /**
   * Hash data using BLAKE2b
   * @param {string|Uint8Array} data - Data to hash
   * @returns {Uint8Array} - Hash (32 bytes)
   */
  hash(data) {
    if (typeof data === 'string') {
      data = this.sodium.from_string(data);
    }
    return this.sodium.crypto_generichash(32, data);
  }

  /**
   * Securely compare two values in constant time
   * @param {Uint8Array} a - First value
   * @param {Uint8Array} b - Second value
   * @returns {boolean} - True if values are equal
   */
  constantTimeEqual(a, b) {
    return this.sodium.memcmp(a, b);
  }

  /**
   * Generate random bytes
   * @param {number} length - Number of bytes to generate
   * @returns {Uint8Array} - Random bytes
   */
  randomBytes(length) {
    return this.sodium.randombytes_buf(length);
  }

  /**
   * Convert Uint8Array to base64 string
   * @param {Uint8Array} bytes - Bytes to encode
   * @returns {string} - Base64 encoded string
   */
  toBase64(bytes) {
    return this.sodium.to_base64(bytes);
  }

  /**
   * Convert base64 string to Uint8Array
   * @param {string} base64 - Base64 encoded string
   * @returns {Uint8Array} - Decoded bytes
   */
  fromBase64(base64) {
    return this.sodium.from_base64(base64);
  }

  /**
   * Convert Uint8Array to string
   * @param {Uint8Array} bytes - Bytes to convert
   * @returns {string} - UTF-8 string
   */
  toString(bytes) {
    return this.sodium.to_string(bytes);
  }

  /**
   * Convert string to Uint8Array
   * @param {string} str - String to convert
   * @returns {Uint8Array} - UTF-8 encoded bytes
   */
  fromString(str) {
    return this.sodium.from_string(str);
  }
}

export default new CryptoUtils();
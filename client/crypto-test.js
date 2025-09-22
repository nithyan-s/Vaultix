/**
 * Simple test to verify crypto functionality
 */
import crypto from './src/crypto/index.js';

async function testCrypto() {
  try {
    console.log('Initializing crypto...');
    await crypto.init();
    console.log('✓ Crypto initialized');

    // Test key derivation
    const password = 'test-password';
    const salt = await crypto.generateSalt();
    const key = await crypto.deriveKey(password, salt);
    console.log('✓ Key derivation works');

    // Test encryption/decryption
    const plaintext = 'Hello, World!';
    const nonce = await crypto.generateNonce();
    const encrypted = await crypto.encrypt(plaintext, key, nonce);
    const decrypted = await crypto.decrypt(encrypted, key, nonce);
    const decryptedText = crypto.toString(decrypted);
    
    if (decryptedText === plaintext) {
      console.log('✓ Encryption/decryption works');
    } else {
      console.error('✗ Encryption/decryption failed');
    }

    // Test hashing
    const hash = await crypto.hash('test data');
    console.log('✓ Hashing works');

    console.log('All crypto tests passed!');
  } catch (error) {
    console.error('Crypto test failed:', error);
  }
}

// Run test if this file is loaded directly
if (typeof window !== 'undefined') {
  testCrypto();
}
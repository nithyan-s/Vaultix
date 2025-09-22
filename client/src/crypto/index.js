/**
 * Smart crypto loader that tries libsodium first, then falls back to Web Crypto API
 */

let cryptoInstance = null;

const createCrypto = async () => {
  if (cryptoInstance) {
    return cryptoInstance;
  }

  // Try to use libsodium first
  try {
    const { default: CryptoDynamic } = await import('./crypto-dynamic.js');
    await CryptoDynamic.init();
    cryptoInstance = CryptoDynamic;
    console.log('Using libsodium-wrappers for cryptography');
    return cryptoInstance;
  } catch (error) {
    console.warn('Failed to load libsodium, falling back to Web Crypto API:', error);
    
    // Fall back to Web Crypto API
    try {
      const { default: FallbackCrypto } = await import('./crypto-fallback.js');
      cryptoInstance = new FallbackCrypto();
      await cryptoInstance.init();
      console.log('Using Web Crypto API for cryptography');
      return cryptoInstance;
    } catch (fallbackError) {
      console.error('Both crypto implementations failed:', fallbackError);
      throw new Error('No cryptographic implementation available');
    }
  }
};

// Export a proxy that dynamically loads the crypto implementation
const crypto = new Proxy({}, {
  get(target, prop) {
    if (prop === 'init') {
      return createCrypto;
    }
    
    return async (...args) => {
      const cryptoImpl = await createCrypto();
      const method = cryptoImpl[prop];
      if (typeof method === 'function') {
        return method.apply(cryptoImpl, args);
      }
      return method;
    };
  }
});

export default crypto;
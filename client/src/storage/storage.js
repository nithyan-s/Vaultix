/**
 * IndexedDB storage layer for the password manager vault
 * Handles encrypted vault data persistence
 */

class StorageManager {
  constructor() {
    this.dbName = 'VaultixDB';
    this.dbVersion = 1;
    this.storeName = 'vault';
    this.db = null;
  }

  /**
   * Initialize the IndexedDB database
   * @returns {Promise<void>}
   */
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        reject(new Error('Failed to open database'));
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create object store for vault data
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'id' });
          
          // Create indexes for efficient querying
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('lastModified', 'lastModified', { unique: false });
        }
      };
    });
  }

  /**
   * Store encrypted vault data
   * @param {string} id - Vault identifier
   * @param {string} encryptedData - Base64 encoded encrypted vault data
   * @param {string} salt - Base64 encoded salt for key derivation
   * @param {string} nonce - Base64 encoded nonce used for encryption
   * @param {string} hash - Hash of the vault for integrity verification
   * @returns {Promise<void>}
   */
  async saveVault(id, encryptedData, salt, nonce, hash) {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      const vaultData = {
        id: id,
        type: 'vault',
        encryptedData: encryptedData,
        salt: salt,
        nonce: nonce,
        hash: hash,
        lastModified: new Date().toISOString(),
        version: 1
      };

      const request = store.put(vaultData);

      request.onerror = () => {
        reject(new Error('Failed to save vault data'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  /**
   * Load encrypted vault data
   * @param {string} id - Vault identifier
   * @returns {Promise<Object|null>} - Vault data or null if not found
   */
  async loadVault(id) {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);

      const request = store.get(id);

      request.onerror = () => {
        reject(new Error('Failed to load vault data'));
      };

      request.onsuccess = () => {
        resolve(request.result || null);
      };
    });
  }

  /**
   * Check if a vault exists
   * @param {string} id - Vault identifier
   * @returns {Promise<boolean>}
   */
  async vaultExists(id) {
    try {
      const vault = await this.loadVault(id);
      return vault !== null;
    } catch (error) {
      return false;
    }
  }

  /**
   * Delete a vault
   * @param {string} id - Vault identifier
   * @returns {Promise<void>}
   */
  async deleteVault(id) {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      const request = store.delete(id);

      request.onerror = () => {
        reject(new Error('Failed to delete vault'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  /**
   * List all available vaults
   * @returns {Promise<Array>} - Array of vault metadata
   */
  async listVaults() {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);
      const index = store.index('type');

      const request = index.getAll('vault');

      request.onerror = () => {
        reject(new Error('Failed to list vaults'));
      };

      request.onsuccess = () => {
        const vaults = request.result.map(vault => ({
          id: vault.id,
          lastModified: vault.lastModified,
          version: vault.version
        }));
        resolve(vaults);
      };
    });
  }

  /**
   * Store application settings
   * @param {Object} settings - Settings object
   * @returns {Promise<void>}
   */
  async saveSettings(settings) {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      const settingsData = {
        id: 'app-settings',
        type: 'settings',
        data: settings,
        lastModified: new Date().toISOString()
      };

      const request = store.put(settingsData);

      request.onerror = () => {
        reject(new Error('Failed to save settings'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  /**
   * Load application settings
   * @returns {Promise<Object>} - Settings object
   */
  async loadSettings() {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readonly');
      const store = transaction.objectStore(this.storeName);

      const request = store.get('app-settings');

      request.onerror = () => {
        reject(new Error('Failed to load settings'));
      };

      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.data : {});
      };
    });
  }

  /**
   * Clear all data (for debugging/reset purposes)
   * @returns {Promise<void>}
   */
  async clearAll() {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([this.storeName], 'readwrite');
      const store = transaction.objectStore(this.storeName);

      const request = store.clear();

      request.onerror = () => {
        reject(new Error('Failed to clear data'));
      };

      request.onsuccess = () => {
        resolve();
      };
    });
  }

  /**
   * Close the database connection
   */
  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

export default new StorageManager();
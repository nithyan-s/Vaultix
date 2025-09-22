/**
 * VaultManager - Core vault management class
 * Handles vault creation, loading, saving, and credential operations
 */

import crypto from '../crypto/index.js';
import storage from '../storage/storage.js';

class VaultManager {
  constructor() {
    this.vault = null;
    this.isUnlocked = false;
    this.masterKey = null;
    this.vaultId = 'default';
    this.lockTimeout = null;
    this.autoLockMinutes = 15; // Auto-lock after 15 minutes of inactivity
  }

  /**
   * Create a new vault with master password
   * @param {string} masterPassword - Master password for the vault
   * @param {string} vaultId - Optional vault identifier
   * @returns {Promise<boolean>} - Success status
   */
  async createVault(masterPassword, vaultId = 'default') {
    try {
      await crypto.init();
      
      if (!masterPassword || masterPassword.length < 8) {
        throw new Error('Master password must be at least 8 characters long');
      }

      // Check if vault already exists
      const exists = await storage.vaultExists(vaultId);
      if (exists) {
        throw new Error('Vault already exists');
      }

      // Generate salt for key derivation
      const salt = crypto.generateSalt();
      
      // Derive master key
      this.masterKey = await crypto.deriveKey(masterPassword, salt);
      
      // Create empty vault structure
      const vaultData = {
        version: 1,
        created: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        credentials: [],
        settings: {
          autoLockMinutes: this.autoLockMinutes,
          passwordGenerator: {
            length: 16,
            lowercase: true,
            uppercase: true,
            numbers: true,
            symbols: true,
            excludeAmbiguous: false
          }
        }
      };

      // Encrypt and save vault
      await this.saveVaultData(vaultData, vaultId, salt);
      
      this.vault = vaultData;
      this.vaultId = vaultId;
      this.isUnlocked = true;
      
      this.startAutoLockTimer();
      
      return true;
    } catch (error) {
      console.error('Failed to create vault:', error);
      throw error;
    }
  }

  /**
   * Unlock an existing vault with master password
   * @param {string} masterPassword - Master password for the vault
   * @param {string} vaultId - Vault identifier
   * @returns {Promise<boolean>} - Success status
   */
  async unlockVault(masterPassword, vaultId = 'default') {
    try {
      await crypto.init();
      
      // Load encrypted vault data
      const storedVault = await storage.loadVault(vaultId);
      if (!storedVault) {
        throw new Error('Vault not found');
      }

      // Derive key from master password and stored salt
      const salt = crypto.fromBase64(storedVault.salt);
      this.masterKey = await crypto.deriveKey(masterPassword, salt);
      
      // Decrypt vault data
      const encryptedData = crypto.fromBase64(storedVault.encryptedData);
      const nonce = crypto.fromBase64(storedVault.nonce);
      
      const decryptedData = await crypto.decrypt(encryptedData, this.masterKey, nonce);
      const vaultJson = crypto.toString(decryptedData);
      
      // Verify vault integrity
      const computedHash = await crypto.hash(vaultJson);
      const storedHash = crypto.fromBase64(storedVault.hash);
      
      if (!crypto.constantTimeEqual(computedHash, storedHash)) {
        throw new Error('Vault integrity check failed');
      }
      
      this.vault = JSON.parse(vaultJson);
      this.vaultId = vaultId;
      this.isUnlocked = true;
      
      // Update auto-lock setting if present
      if (this.vault.settings?.autoLockMinutes) {
        this.autoLockMinutes = this.vault.settings.autoLockMinutes;
      }
      
      this.startAutoLockTimer();
      
      return true;
    } catch (error) {
      console.error('Failed to unlock vault:', error);
      throw error;
    }
  }

  /**
   * Lock the vault and clear sensitive data
   */
  lockVault() {
    this.vault = null;
    this.isUnlocked = false;
    this.masterKey = null;
    this.clearAutoLockTimer();
  }

  /**
   * Change the master password
   * @param {string} currentPassword - Current master password
   * @param {string} newPassword - New master password
   * @returns {Promise<boolean>} - Success status
   */
  async changeMasterPassword(currentPassword, newPassword) {
    try {
      if (!this.isUnlocked) {
        throw new Error('Vault must be unlocked to change password');
      }

      if (!newPassword || newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters long');
      }

      // Verify current password by attempting to unlock
      const tempManager = new VaultManager();
      await tempManager.unlockVault(currentPassword, this.vaultId);

      // Generate new salt and derive new key
      const newSalt = crypto.generateSalt();
      const newMasterKey = await crypto.deriveKey(newPassword, newSalt);

      // Update master key and save vault
      this.masterKey = newMasterKey;
      await this.saveVaultData(this.vault, this.vaultId, newSalt);

      return true;
    } catch (error) {
      console.error('Failed to change master password:', error);
      throw error;
    }
  }

  /**
   * Add a new credential to the vault
   * @param {Object} credential - Credential object
   * @returns {Promise<string>} - Credential ID
   */
  async addCredential(credential) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    const id = this.generateId();
    const now = new Date().toISOString();
    
    const newCredential = {
      id,
      title: credential.title || '',
      username: credential.username || '',
      password: credential.password || '',
      url: credential.url || '',
      notes: credential.notes || '',
      tags: credential.tags || [],
      favorite: credential.favorite || false,
      created: now,
      lastModified: now,
      lastUsed: null
    };

    this.vault.credentials.push(newCredential);
    this.vault.lastModified = now;
    
    await this.saveVaultData(this.vault);
    this.resetAutoLockTimer();
    
    return id;
  }

  /**
   * Update an existing credential
   * @param {string} id - Credential ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<boolean>} - Success status
   */
  async updateCredential(id, updates) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    const index = this.vault.credentials.findIndex(cred => cred.id === id);
    if (index === -1) {
      throw new Error('Credential not found');
    }

    const now = new Date().toISOString();
    
    // Update credential fields
    Object.assign(this.vault.credentials[index], updates, {
      lastModified: now
    });
    
    this.vault.lastModified = now;
    
    await this.saveVaultData(this.vault);
    this.resetAutoLockTimer();
    
    return true;
  }

  /**
   * Delete a credential
   * @param {string} id - Credential ID
   * @returns {Promise<boolean>} - Success status
   */
  async deleteCredential(id) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    const index = this.vault.credentials.findIndex(cred => cred.id === id);
    if (index === -1) {
      throw new Error('Credential not found');
    }

    this.vault.credentials.splice(index, 1);
    this.vault.lastModified = new Date().toISOString();
    
    await this.saveVaultData(this.vault);
    this.resetAutoLockTimer();
    
    return true;
  }

  /**
   * Get a credential by ID
   * @param {string} id - Credential ID
   * @returns {Object|null} - Credential object or null
   */
  getCredential(id) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    return this.vault.credentials.find(cred => cred.id === id) || null;
  }

  /**
   * Search credentials
   * @param {string} query - Search query
   * @returns {Array} - Matching credentials
   */
  searchCredentials(query) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    if (!query) {
      return this.vault.credentials;
    }

    const lowerQuery = query.toLowerCase();
    
    return this.vault.credentials.filter(cred => 
      cred.title.toLowerCase().includes(lowerQuery) ||
      cred.username.toLowerCase().includes(lowerQuery) ||
      cred.url.toLowerCase().includes(lowerQuery) ||
      cred.notes.toLowerCase().includes(lowerQuery) ||
      cred.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
    );
  }

  /**
   * Get all credentials
   * @returns {Array} - All credentials
   */
  getAllCredentials() {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    return [...this.vault.credentials];
  }

  /**
   * Import credentials from CSV data
   * @param {string} csvData - CSV formatted credential data
   * @returns {Promise<number>} - Number of imported credentials
   */
  async importCredentials(csvData) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    const lines = csvData.trim().split('\n');
    if (lines.length < 2) {
      throw new Error('Invalid CSV data');
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const imported = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      
      if (values.length !== headers.length) {
        continue; // Skip malformed rows
      }

      const credential = {};
      headers.forEach((header, index) => {
        const value = values[index].replace(/^["']|["']$/g, ''); // Remove quotes
        
        switch (header) {
          case 'title':
          case 'name':
          case 'site':
            credential.title = value;
            break;
          case 'username':
          case 'user':
          case 'email':
            credential.username = value;
            break;
          case 'password':
          case 'pass':
            credential.password = value;
            break;
          case 'url':
          case 'website':
          case 'link':
            credential.url = value;
            break;
          case 'notes':
          case 'description':
            credential.notes = value;
            break;
        }
      });

      if (credential.title || credential.username) {
        await this.addCredential(credential);
        imported.push(credential);
      }
    }

    return imported.length;
  }

  /**
   * Export credentials to CSV format
   * @returns {string} - CSV formatted data
   */
  exportCredentials() {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    const headers = ['Title', 'Username', 'Password', 'URL', 'Notes', 'Tags'];
    const rows = [headers.join(',')];

    this.vault.credentials.forEach(cred => {
      const row = [
        this.escapeCSVField(cred.title),
        this.escapeCSVField(cred.username),
        this.escapeCSVField(cred.password),
        this.escapeCSVField(cred.url),
        this.escapeCSVField(cred.notes),
        this.escapeCSVField(cred.tags.join(';'))
      ];
      rows.push(row.join(','));
    });

    return rows.join('\n');
  }

  /**
   * Update vault settings
   * @param {Object} settings - Settings to update
   * @returns {Promise<void>}
   */
  async updateSettings(settings) {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    Object.assign(this.vault.settings, settings);
    
    if (settings.autoLockMinutes) {
      this.autoLockMinutes = settings.autoLockMinutes;
      this.resetAutoLockTimer();
    }

    this.vault.lastModified = new Date().toISOString();
    await this.saveVaultData(this.vault);
  }

  /**
   * Get vault statistics
   * @returns {Object} - Vault statistics
   */
  getVaultStats() {
    if (!this.isUnlocked) {
      throw new Error('Vault must be unlocked');
    }

    const credentials = this.vault.credentials;
    const now = new Date();
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    return {
      totalCredentials: credentials.length,
      favoriteCredentials: credentials.filter(c => c.favorite).length,
      recentlyAdded: credentials.filter(c => new Date(c.created) > oneMonthAgo).length,
      recentlyModified: credentials.filter(c => new Date(c.lastModified) > oneMonthAgo).length,
      withoutPasswords: credentials.filter(c => !c.password).length,
      duplicatePasswords: this.findDuplicatePasswords().length,
      created: this.vault.created,
      lastModified: this.vault.lastModified
    };
  }

  /**
   * Find credentials with duplicate passwords
   * @returns {Array} - Credentials with duplicate passwords
   */
  findDuplicatePasswords() {
    if (!this.isUnlocked) {
      return [];
    }

    const passwordMap = new Map();
    const duplicates = [];

    this.vault.credentials.forEach(cred => {
      if (cred.password) {
        if (passwordMap.has(cred.password)) {
          passwordMap.get(cred.password).push(cred);
        } else {
          passwordMap.set(cred.password, [cred]);
        }
      }
    });

    passwordMap.forEach((credentials, password) => {
      if (credentials.length > 1) {
        duplicates.push(...credentials);
      }
    });

    return duplicates;
  }

  /**
   * Save vault data to storage
   * @private
   */
  async saveVaultData(vaultData, vaultId = this.vaultId, salt = null) {
    const vaultJson = JSON.stringify(vaultData);
    const vaultBytes = crypto.fromString(vaultJson);
    
    // Generate nonce for encryption
    const nonce = crypto.generateNonce();
    
    // Encrypt vault data
    const encryptedData = await crypto.encrypt(vaultBytes, this.masterKey, nonce);
    
    // Generate hash for integrity verification
    const hash = await crypto.hash(vaultJson);
    
    // Save to storage
    await storage.saveVault(
      vaultId,
      crypto.toBase64(encryptedData),
      crypto.toBase64(salt || crypto.generateSalt()),
      crypto.toBase64(nonce),
      crypto.toBase64(hash)
    );
  }

  /**
   * Generate a unique ID
   * @private
   */
  generateId() {
    return crypto.toBase64(crypto.randomBytes(16)).replace(/[^a-zA-Z0-9]/g, '').substring(0, 12);
  }

  /**
   * Escape CSV field
   * @private
   */
  escapeCSVField(field) {
    if (field.includes(',') || field.includes('"') || field.includes('\n')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }

  /**
   * Start auto-lock timer
   * @private
   */
  startAutoLockTimer() {
    this.clearAutoLockTimer();
    if (this.autoLockMinutes > 0) {
      this.lockTimeout = setTimeout(() => {
        this.lockVault();
      }, this.autoLockMinutes * 60 * 1000);
    }
  }

  /**
   * Reset auto-lock timer
   * @private
   */
  resetAutoLockTimer() {
    if (this.isUnlocked) {
      this.startAutoLockTimer();
    }
  }

  /**
   * Clear auto-lock timer
   * @private
   */
  clearAutoLockTimer() {
    if (this.lockTimeout) {
      clearTimeout(this.lockTimeout);
      this.lockTimeout = null;
    }
  }
}

export default VaultManager;
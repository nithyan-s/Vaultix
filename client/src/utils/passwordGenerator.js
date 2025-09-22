/**
 * Password generator utility with configurable options
 * Generates cryptographically secure passwords
 */

import crypto from '../crypto/index.js';

class PasswordGenerator {
  constructor() {
    // Character sets for password generation
    this.charSets = {
      lowercase: 'abcdefghijklmnopqrstuvwxyz',
      uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      numbers: '0123456789',
      symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
      ambiguous: 'il1Lo0O' // Characters that might be confusing
    };
  }

  /**
   * Generate a secure password with specified options
   * @param {Object} options - Password generation options
   * @param {number} options.length - Password length (default: 16)
   * @param {boolean} options.lowercase - Include lowercase letters (default: true)
   * @param {boolean} options.uppercase - Include uppercase letters (default: true)
   * @param {boolean} options.numbers - Include numbers (default: true)
   * @param {boolean} options.symbols - Include symbols (default: true)
   * @param {boolean} options.excludeAmbiguous - Exclude ambiguous characters (default: false)
   * @param {string} options.excludeChars - Additional characters to exclude (default: '')
   * @param {string} options.requireChars - Characters that must be included (default: '')
   * @returns {Promise<string>} - Generated password
   */
  async generate(options = {}) {
    await crypto.init();

    const {
      length = 16,
      lowercase = true,
      uppercase = true,
      numbers = true,
      symbols = true,
      excludeAmbiguous = false,
      excludeChars = '',
      requireChars = ''
    } = options;

    // Validate length
    if (length < 4 || length > 128) {
      throw new Error('Password length must be between 4 and 128 characters');
    }

    // Build character set
    let charset = '';
    
    if (lowercase) charset += this.charSets.lowercase;
    if (uppercase) charset += this.charSets.uppercase;
    if (numbers) charset += this.charSets.numbers;
    if (symbols) charset += this.charSets.symbols;

    if (!charset) {
      throw new Error('At least one character type must be selected');
    }

    // Remove ambiguous characters if requested
    if (excludeAmbiguous) {
      charset = this.removeChars(charset, this.charSets.ambiguous);
    }

    // Remove additional excluded characters
    if (excludeChars) {
      charset = this.removeChars(charset, excludeChars);
    }

    if (charset.length === 0) {
      throw new Error('No valid characters remaining after exclusions');
    }

    // Generate password
    let password = '';
    const charsetArray = charset.split('');

    // Ensure at least one character from each required type
    const requiredChars = [];
    if (lowercase && charset.includes(this.charSets.lowercase[0])) {
      requiredChars.push(this.getRandomChar(this.charSets.lowercase, excludeAmbiguous, excludeChars));
    }
    if (uppercase && charset.includes(this.charSets.uppercase[0])) {
      requiredChars.push(this.getRandomChar(this.charSets.uppercase, excludeAmbiguous, excludeChars));
    }
    if (numbers && charset.includes(this.charSets.numbers[0])) {
      requiredChars.push(this.getRandomChar(this.charSets.numbers, excludeAmbiguous, excludeChars));
    }
    if (symbols && charset.includes(this.charSets.symbols[0])) {
      requiredChars.push(this.getRandomChar(this.charSets.symbols, excludeAmbiguous, excludeChars));
    }

    // Add required characters from options
    if (requireChars) {
      for (const char of requireChars) {
        if (charset.includes(char)) {
          requiredChars.push(char);
        }
      }
    }

    // Add required characters to password
    for (const char of requiredChars) {
      password += char;
    }

    // Fill remaining length with random characters
    const remainingLength = length - password.length;
    for (let i = 0; i < remainingLength; i++) {
      const randomIndex = this.getSecureRandomInt(charsetArray.length);
      password += charsetArray[randomIndex];
    }

    // Shuffle the password to avoid predictable patterns
    password = this.shuffleString(password);

    return password;
  }

  /**
   * Generate multiple passwords at once
   * @param {number} count - Number of passwords to generate
   * @param {Object} options - Password generation options
   * @returns {Promise<Array<string>>} - Array of generated passwords
   */
  async generateMultiple(count, options = {}) {
    if (count < 1 || count > 100) {
      throw new Error('Count must be between 1 and 100');
    }

    const passwords = [];
    for (let i = 0; i < count; i++) {
      passwords.push(await this.generate(options));
    }
    return passwords;
  }

  /**
   * Check password strength
   * @param {string} password - Password to check
   * @returns {Object} - Strength analysis
   */
  checkStrength(password) {
    if (!password) {
      return { score: 0, feedback: 'Password is empty' };
    }

    let score = 0;
    const feedback = [];

    // Length check
    if (password.length >= 12) {
      score += 2;
    } else if (password.length >= 8) {
      score += 1;
    } else {
      feedback.push('Password should be at least 8 characters long');
    }

    // Character type checks
    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Add lowercase letters');

    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Add uppercase letters');

    if (/[0-9]/.test(password)) score += 1;
    else feedback.push('Add numbers');

    if (/[^a-zA-Z0-9]/.test(password)) score += 1;
    else feedback.push('Add symbols');

    // Complexity checks
    const uniqueChars = new Set(password).size;
    if (uniqueChars >= password.length * 0.7) {
      score += 1;
    } else {
      feedback.push('Avoid repeating characters');
    }

    // Pattern checks
    if (!/(.)\1{2,}/.test(password)) {
      score += 1;
    } else {
      feedback.push('Avoid character repetition');
    }

    // Determine strength level
    let level = 'Very Weak';
    if (score >= 7) level = 'Very Strong';
    else if (score >= 6) level = 'Strong';
    else if (score >= 4) level = 'Moderate';
    else if (score >= 2) level = 'Weak';

    return {
      score,
      level,
      feedback: feedback.length > 0 ? feedback : ['Password looks good!']
    };
  }

  /**
   * Generate a memorable passphrase using a word list
   * @param {Object} options - Passphrase options
   * @param {number} options.wordCount - Number of words (default: 4)
   * @param {string} options.separator - Word separator (default: '-')
   * @param {boolean} options.capitalize - Capitalize first letter of each word (default: false)
   * @param {boolean} options.includeNumbers - Include numbers (default: false)
   * @returns {Promise<string>} - Generated passphrase
   */
  async generatePassphrase(options = {}) {
    const {
      wordCount = 4,
      separator = '-',
      capitalize = false,
      includeNumbers = false
    } = options;

    // Simple word list for passphrase generation
    const words = [
      'apple', 'banana', 'cherry', 'dragon', 'eagle', 'forest', 'guitar', 'house',
      'island', 'jungle', 'kernel', 'lemon', 'mountain', 'ocean', 'piano', 'quiet',
      'river', 'sunset', 'tiger', 'umbrella', 'violet', 'window', 'yellow', 'zebra',
      'bridge', 'castle', 'dream', 'flower', 'garden', 'hammer', 'ice', 'jacket',
      'kite', 'lamp', 'moon', 'night', 'orange', 'paper', 'queen', 'robot',
      'stone', 'tree', 'uncle', 'voice', 'water', 'extra', 'youth', 'zoom'
    ];

    if (wordCount < 2 || wordCount > 10) {
      throw new Error('Word count must be between 2 and 10');
    }

    const selectedWords = [];
    const usedIndices = new Set();

    for (let i = 0; i < wordCount; i++) {
      let randomIndex;
      do {
        randomIndex = this.getSecureRandomInt(words.length);
      } while (usedIndices.has(randomIndex));
      
      usedIndices.add(randomIndex);
      let word = words[randomIndex];
      
      if (capitalize) {
        word = word.charAt(0).toUpperCase() + word.slice(1);
      }
      
      selectedWords.push(word);
    }

    let passphrase = selectedWords.join(separator);

    if (includeNumbers) {
      const number = this.getSecureRandomInt(9999).toString().padStart(2, '0');
      passphrase += separator + number;
    }

    return passphrase;
  }

  /**
   * Remove specific characters from a string
   * @private
   */
  removeChars(str, charsToRemove) {
    return str.split('').filter(char => !charsToRemove.includes(char)).join('');
  }

  /**
   * Get a random character from a character set
   * @private
   */
  getRandomChar(charset, excludeAmbiguous = false, excludeChars = '') {
    let validChars = charset;
    if (excludeAmbiguous) {
      validChars = this.removeChars(validChars, this.charSets.ambiguous);
    }
    if (excludeChars) {
      validChars = this.removeChars(validChars, excludeChars);
    }
    
    if (validChars.length === 0) {
      throw new Error('No valid characters available');
    }
    
    const randomIndex = this.getSecureRandomInt(validChars.length);
    return validChars[randomIndex];
  }

  /**
   * Generate a cryptographically secure random integer
   * @private
   */
  getSecureRandomInt(max) {
    const randomBytes = crypto.randomBytes(4);
    const randomValue = new DataView(randomBytes.buffer).getUint32(0, true);
    return randomValue % max;
  }

  /**
   * Shuffle a string using Fisher-Yates algorithm
   * @private
   */
  shuffleString(str) {
    const array = str.split('');
    for (let i = array.length - 1; i > 0; i--) {
      const j = this.getSecureRandomInt(i + 1);
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array.join('');
  }
}

export default new PasswordGenerator();
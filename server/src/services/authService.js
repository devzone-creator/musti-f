const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const DatabaseUtils = require('../config/db-utils');

class AuthService {
  static generateAccessToken(userId, email, role) {
    return jwt.sign(
      { userId, email, role }, 
      process.env.JWT_SECRET, 
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
  }

  static generateRefreshToken(userId) {
    return jwt.sign(
      { userId }, 
      process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET, 
      { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
    );
  }

  static async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  static validatePasswordStrength(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChar = /[@$!%*?&]/.test(password);

    const errors = [];

    if (password.length < minLength) {
      errors.push(`Password must be at least ${minLength} characters long`);
    }
    if (!hasUpperCase) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!hasLowerCase) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!hasNumbers) {
      errors.push('Password must contain at least one number');
    }
    if (!hasSpecialChar) {
      errors.push('Password must contain at least one special character (@$!%*?&)');
    }

    return {
      isValid: errors.length === 0,
      errors,
      strength: this.calculatePasswordStrength(password)
    };
  }

  static calculatePasswordStrength(password) {
    let score = 0;
    
    // Length bonus
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    
    // Character variety bonus
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[@$!%*?&]/.test(password)) score += 1;
    
    // Additional complexity bonus
    if (/[^A-Za-z0-9@$!%*?&]/.test(password)) score += 1;
    
    if (score <= 3) return 'weak';
    if (score <= 5) return 'medium';
    if (score <= 7) return 'strong';
    return 'very-strong';
  }

  // Handle failed login attempts and account lockout
  static async handleFailedLogin(userId) {
    try {
      const user = await DatabaseUtils.findOne('users', { id: userId });
      if (!user) return;

      const failedAttempts = (user.failed_login_attempts || 0) + 1;
      const maxAttempts = 5;
      const lockoutDuration = 30; // minutes

      let updateData = {
        failed_login_attempts: failedAttempts
      };

      // Lock account if max attempts reached
      if (failedAttempts >= maxAttempts) {
        const lockoutUntil = new Date(Date.now() + lockoutDuration * 60 * 1000);
        updateData.lockout_until = lockoutUntil;
        updateData.failed_login_attempts = 0; // Reset counter after lockout
      }

      await DatabaseUtils.update('users', updateData, { id: userId });
    } catch (error) {
      console.error('Failed to handle failed login:', error.message);
    }
  }

  // Register new user
  static async register(userData) {
    try {
      const { email, password, name, phone } = userData;

      // Check if user already exists
      const existingUser = await DatabaseUtils.findOne('users', { email });
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Validate password strength
      const passwordValidation = this.validatePasswordStrength(password);
      if (!passwordValidation.isValid) {
        throw new Error(passwordValidation.errors.join('. '));
      }

      // Hash password
      const passwordHash = await this.hashPassword(password);

      // Generate verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      const emailVerificationTokenExpires = new Date(Date.now() + 3600000); // 1 hour

      // Create user
      const newUser = await DatabaseUtils.insert('users', {
        email: email.toLowerCase(),
        password: passwordHash,
        name: name,
        phone: phone || null,
        role: 'customer',
        is_active: false, // User is inactive until email is verified
        email_verification_token: verificationToken,
        email_verification_token_expires: emailVerificationTokenExpires,
        created_at: new Date(),
        updated_at: new Date()
      });

      // TODO: Send verification email
      // const emailResult = await EmailService.sendVerificationEmail(newUser.email, verificationToken);
      
      let message = 'Registration successful. Please check your email to verify your account.';
      // For now, we'll skip email verification in development
      if (process.env.NODE_ENV === 'development') {
        await DatabaseUtils.update('users', { is_active: true }, { id: newUser.id });
        message = 'Registration successful. Account activated for development.';
      }

      return {
        success: true,
        message,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role
        }
      };
    } catch (error) {
      console.error('Registration error:', error.message);
      
      // Handle duplicate email error
      if (error.message.includes('duplicate key') || error.message.includes('already exists')) {
        throw new Error('An account with this email already exists');
      }
      
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Login user
  static async login(email, password) {
    try {
      // Find user by email
      const user = await DatabaseUtils.findOne('users', { email: email.toLowerCase() });
      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check if user is active
      if (!user.is_active) {
        throw new Error('Please verify your email address before logging in');
      }

      // Check if account is locked
      if (user.lockout_until && new Date(user.lockout_until) > new Date()) {
        const lockoutTime = Math.ceil((new Date(user.lockout_until) - new Date()) / 60000);
        throw new Error(`Account is locked. Please try again in ${lockoutTime} minutes.`);
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        // Increment failed login attempts
        await this.handleFailedLogin(user.id);
        throw new Error('Invalid email or password');
      }

      // Reset failed login attempts on successful login
      if (user.failed_login_attempts > 0) {
        await DatabaseUtils.update('users', {
          failed_login_attempts: 0,
          lockout_until: null
        }, { id: user.id });
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id, user.email, user.role);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token in database
      try {
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        await DatabaseUtils.insert('refresh_tokens', {
          user_id: user.id,
          token: refreshToken,
          expires_at: expiresAt,
          created_at: new Date()
        });
      } catch (tokenError) {
        console.warn('Failed to store refresh token, continuing with login:', tokenError.message);
      }

      // Remove sensitive data
      delete user.password;
      delete user.email_verification_token;
      delete user.email_verification_token_expires;

      return {
        success: true,
        user,
        accessToken,
        refreshToken,
        message: 'Login successful'
      };
    } catch (error) {
      console.error('Login error:', error.message);
      throw new Error(error.message || 'Login failed');
    }
  }

  // Refresh access token
  static async refreshAccessToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET);
      const userId = decoded.userId;

      // Check if refresh token exists in database
      const refreshToken = await DatabaseUtils.findOne('refresh_tokens', { token, user_id: userId });
      if (!refreshToken) {
        throw new Error('Invalid refresh token.');
      }

      // Check if refresh token has expired
      if (new Date(refreshToken.expires_at) < new Date()) {
        throw new Error('Refresh token has expired.');
      }

      // Generate new access token
      const user = await DatabaseUtils.findOne('users', { id: userId });
      const accessToken = this.generateAccessToken(user.id, user.email, user.role);

      return {
        success: true,
        accessToken,
      };
    } catch (error) {
      console.error('Refresh token error:', error.message);
      throw new Error(error.message || 'Failed to refresh access token');
    }
  }

  // Logout user
  static async logout(token) {
    try {
      await DatabaseUtils.delete('refresh_tokens', { token });
      return { success: true, message: 'Logged out successfully' };
    } catch (error) {
      console.error('Logout error:', error.message);
      throw new Error(error.message || 'Logout failed');
    }
  }

  // Get user profile
  static async getProfile(userId) {
    try {
      const user = await DatabaseUtils.findOne('users', { id: userId });
      if (!user) {
        throw new Error('User not found');
      }

      // Remove sensitive information
      delete user.password;
      delete user.email_verification_token;
      delete user.email_verification_token_expires;

      return {
        success: true,
        user
      };
    } catch (error) {
      console.error('Get profile error:', error.message);
      throw new Error(error.message || 'Failed to get profile');
    }
  }

  // Update user profile
  static async updateProfile(userId, updateData) {
    try {
      const { name, phone } = updateData;

      const user = await DatabaseUtils.findOne('users', { id: userId });
      if (!user) {
        throw new Error('User not found');
      }

      const updatedUser = await DatabaseUtils.update('users', {
        name: name,
        phone: phone || null,
        updated_at: new Date()
      }, { id: userId });

      // Remove sensitive information
      delete updatedUser.password;
      delete updatedUser.email_verification_token;
      delete updatedUser.email_verification_token_expires;

      return {
        success: true,
        user: updatedUser,
        message: 'Profile updated successfully'
      };
    } catch (error) {
      console.error('Update profile error:', error.message);
      throw new Error(error.message || 'Failed to update profile');
    }
  }

  // Change password
  static async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await DatabaseUtils.findOne('users', { id: userId });
      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isCurrentPasswordValid) {
        throw new Error('Current password is incorrect');
      }

      // Validate new password strength
      const passwordValidation = this.validatePasswordStrength(newPassword);
      if (!passwordValidation.isValid) {
        throw new Error(passwordValidation.errors.join('. '));
      }

      // Check if new password is different from current password
      const isSamePassword = await bcrypt.compare(newPassword, user.password);
      if (isSamePassword) {
        throw new Error('New password must be different from current password');
      }

      // Hash new password
      const newPasswordHash = await this.hashPassword(newPassword);

      // Update password and reset any lockout status
      await DatabaseUtils.update('users', {
        password: newPasswordHash,
        failed_login_attempts: 0,
        lockout_until: null,
        updated_at: new Date()
      }, { id: userId });

      return {
        success: true,
        message: 'Password changed successfully'
      };
    } catch (error) {
      console.error('Change password error:', error.message);
      throw new Error(error.message || 'Failed to change password');
    }
  }

  // Verify JWT token
  static async verifyToken(token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await DatabaseUtils.findOne('users', { id: decoded.userId });
      
      if (!user || !user.is_active) {
        throw new Error('Invalid token or user not active');
      }

      // Remove sensitive data
      delete user.password;
      delete user.email_verification_token;
      delete user.email_verification_token_expires;

      return {
        success: true,
        user,
        decoded
      };
    } catch (error) {
      console.error('Token verification error:', error.message);
      throw new Error('Invalid or expired token');
    }
  }
}

module.exports = AuthService;
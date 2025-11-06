const { validationResult } = require('express-validator');
const AuthService = require('../services/authService');

async function register(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { name, email, password, phone } = req.body || {};

    const result = await AuthService.register({
      name,
      email,
      password,
      phone
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Register controller error:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function login(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { email, password } = req.body || {};

    const result = await AuthService.login(email, password);

    // Set refresh token as httpOnly cookie
    if (result.refreshToken) {
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });
    }

    res.json({
      success: result.success,
      message: result.message,
      user: result.user,
      token: result.accessToken
    });
  } catch (error) {
    console.error('Login controller error:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function refreshToken(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken || req.headers['x-refresh-token'];
    
    if (!refreshToken) {
      return res.status(401).json({ 
        success: false, 
        error: 'Refresh token required' 
      });
    }

    const result = await AuthService.refreshAccessToken(refreshToken);
    res.json(result);
  } catch (error) {
    console.error('Refresh token controller error:', error.message);
    res.status(401).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function logout(req, res) {
  try {
    const refreshToken = req.cookies?.refreshToken || req.headers['x-refresh-token'];
    
    if (refreshToken) {
      await AuthService.logout(refreshToken);
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken');
    
    res.json({ 
      success: true, 
      message: 'Logged out successfully' 
    });
  } catch (error) {
    console.error('Logout controller error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function getProfile(req, res) {
  try {
    const result = await AuthService.getProfile(req.user.id);
    res.json(result);
  } catch (error) {
    console.error('Get profile controller error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function updateProfile(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { name, phone } = req.body || {};

    const result = await AuthService.updateProfile(req.user.id, {
      name,
      phone
    });

    res.json(result);
  } catch (error) {
    console.error('Update profile controller error:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
}

async function changePassword(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { currentPassword, newPassword } = req.body || {};

    const result = await AuthService.changePassword(
      req.user.id, 
      currentPassword, 
      newPassword
    );

    res.json(result);
  } catch (error) {
    console.error('Change password controller error:', error.message);
    res.status(400).json({ 
      success: false, 
      error: error.message 
    });
  }
}

module.exports = { 
  register, 
  login, 
  refreshToken, 
  logout, 
  getProfile, 
  updateProfile, 
  changePassword 
};

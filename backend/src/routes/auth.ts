import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '../config/env';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { 
  loginSchema, 
  registerSchema, 
  forgotPasswordSchema, 
  resetPasswordSchema 
} from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

const generateTokens = (user: { id: string; email: string; role: string; siteId: string | null }) => {
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role, siteId: user.siteId },
    config.JWT_SECRET,
    { expiresIn: config.JWT_ACCESS_EXPIRY as jwt.SignOptions['expiresIn'] }
  );
  
  const refreshToken = jwt.sign(
    { userId: user.id, type: 'refresh' },
    config.JWT_REFRESH_SECRET,
    { expiresIn: config.JWT_REFRESH_EXPIRY as jwt.SignOptions['expiresIn'] }
  );
  
  return { accessToken, refreshToken };
};

const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    const users = await query(
      'SELECT id, email, password_hash, full_name, role, site_id, is_active, email_verified FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    
    if (users.length === 0) {
      throw new AppError('Invalid credentials', 401, 'UNAUTHORIZED');
    }
    
    const user = users[0];
    
    if (!user.is_active) {
      throw new AppError('Account is deactivated', 401, 'UNAUTHORIZED');
    }
    
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      throw new AppError('Invalid credentials', 401, 'UNAUTHORIZED');
    }
    
    await query(
      'UPDATE users SET last_login = NOW() WHERE id = $1',
      [user.id]
    );
    
    const { accessToken, refreshToken } = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
      siteId: user.site_id,
    });
    
    const refreshTokenHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    await query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, refreshTokenHash, expiresAt]
    );
    
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    
    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
          role: user.role,
          siteId: user.site_id,
        },
        accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/register', validate(registerSchema), async (req, res, next) => {
  try {
    const { email, password, fullName, role, siteId } = req.body;
    
    const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.length > 0) {
      throw new AppError('Email already registered', 409, 'CONFLICT');
    }
    
    const passwordHash = await bcrypt.hash(password, 12);
    
    const result = await query(
      `INSERT INTO users (email, password_hash, full_name, role, site_id, email_verified)
       VALUES ($1, $2, $3, $4, $5, true)
       RETURNING id, email, full_name, role, site_id`,
      [email.toLowerCase(), passwordHash, fullName, role, siteId || null]
    );
    
    const user = result[0];
    
    res.status(201).json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        siteId: user.site_id,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refresh_token;
    
    if (!refreshToken) {
      throw new AppError('No refresh token', 401, 'UNAUTHORIZED');
    }
    
    const tokenHash = hashToken(refreshToken);
    
    const tokens = await query(
      'SELECT rt.*, u.id, u.email, u.role, u.site_id, u.is_active FROM refresh_tokens rt JOIN users u ON rt.user_id = u.id WHERE rt.token_hash = $1 AND rt.revoked_at IS NULL AND rt.expires_at > NOW()',
      [tokenHash]
    );
    
    if (tokens.length === 0 || !tokens[0].is_active) {
      throw new AppError('Invalid refresh token', 401, 'UNAUTHORIZED');
    }
    
    const user = tokens[0];
    
    await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1', [user.id]);
    
    const { accessToken, refreshToken: newRefreshToken } = generateTokens({
      id: user.id,
      email: user.email,
      role: user.role,
      siteId: user.site_id,
    });
    
    const newTokenHash = hashToken(newRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    await query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [user.id, newTokenHash, expiresAt]
    );
    
    res.cookie('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    
    res.json({ success: true, data: { accessToken } });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refresh_token;
    
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1', [tokenHash]);
    }
    
    res.clearCookie('refresh_token', {
      httpOnly: true,
      secure: config.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (error) {
    next(error);
  }
});

router.post('/forgot-password', validate(forgotPasswordSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    
    const users = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    
    if (users.length > 0) {
      const user = users[0];
      const resetToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashToken(resetToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      
      await query(
        'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
        [user.id, tokenHash, expiresAt]
      );
      
      console.log(`Password reset token for ${email}: ${resetToken}`);
    }
    
    res.json({ success: true, data: { message: 'If email exists, reset link sent' } });
  } catch (error) {
    next(error);
  }
});

router.post('/reset-password', validate(resetPasswordSchema), async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const tokenHash = hashToken(token);
    
    const tokens = await query(
      'SELECT prt.*, u.id FROM password_reset_tokens prt JOIN users u ON prt.user_id = u.id WHERE prt.token_hash = $1 AND prt.used_at IS NULL AND prt.expires_at > NOW()',
      [tokenHash]
    );
    
    if (tokens.length === 0) {
      throw new AppError('Invalid or expired reset token', 400, 'VALIDATION_ERROR');
    }
    
    const resetToken = tokens[0];
    const passwordHash = await bcrypt.hash(password, 12);
    
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, resetToken.id]);
    await query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1', [resetToken.id]);
    await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1', [resetToken.id]);
    
    res.json({ success: true, data: { message: 'Password reset successful' } });
  } catch (error) {
    next(error);
  }
});

router.get('/me', async (req: AuthRequest, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401, 'UNAUTHORIZED');
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.JWT_SECRET) as { userId: string };
    
    const users = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.site_id, u.is_active, u.email_verified, u.last_login, u.created_at, s.code as site_code
       FROM users u LEFT JOIN sites s ON u.site_id = s.id WHERE u.id = $1`,
      [decoded.userId]
    );
    
    if (users.length === 0 || !users[0].is_active) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    
    const user = users[0];
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        siteId: user.site_id,
        siteCode: user.site_code,
        isActive: user.is_active,
        emailVerified: user.email_verified,
        lastLogin: user.last_login,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
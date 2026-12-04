import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { requireRole } from '../middleware/auth';
import { 
  registerSchema,
  updateUserSchema, 
  paginationSchema, 
  idParamSchema 
} from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireRole('hr_admin'));

router.get('/', validate(paginationSchema), async (req: AuthRequest, res, next) => {
  try {
    const { page, limit, search, role, siteId, isActive, sortBy, sortOrder } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (search) {
      whereClause += ` AND (email ILIKE $${paramIndex} OR full_name ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    if (role) {
      whereClause += ` AND role = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }
    
    if (siteId) {
      whereClause += ` AND site_id = $${paramIndex}`;
      params.push(siteId);
      paramIndex++;
    }
    
    if (isActive !== undefined) {
      whereClause += ` AND is_active = $${paramIndex}`;
      params.push(isActive === 'true');
      paramIndex++;
    }
    
    const allowedSortFields = ['email', 'full_name', 'role', 'created_at', 'last_login'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'created_at';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    
    const countResult = await query(
      `SELECT COUNT(*) FROM users ${whereClause}`,
      params
    );
    const total = parseInt(countResult[0].count);
    
    params.push(limit, offset);
    const users = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.site_id, u.is_active, u.email_verified, u.last_login, u.created_at, s.code as site_code
       FROM users u LEFT JOIN sites s ON u.site_id = s.id
       ${whereClause}
       ORDER BY u.${sortField} ${sortDir}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      params
    );
    
    res.json({
      success: true,
      data: users,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', validate(registerSchema), async (req: AuthRequest, res, next) => {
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
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const users = await query(
      `SELECT u.id, u.email, u.full_name, u.role, u.site_id, u.is_active, u.email_verified, u.last_login, u.created_at, s.code as site_code
       FROM users u LEFT JOIN sites s ON u.site_id = s.id WHERE u.id = $1`,
      [req.params.id]
    );
    
    if (users.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    
    res.json({ success: true, data: users[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', validate(updateUserSchema), async (req: AuthRequest, res, next) => {
  try {
    const { fullName, role, siteId, isActive } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (fullName !== undefined) {
      updates.push(`full_name = $${paramIndex++}`);
      params.push(fullName);
    }
    if (role !== undefined) {
      updates.push(`role = $${paramIndex++}`);
      params.push(role);
    }
    if (siteId !== undefined) {
      updates.push(`site_id = $${paramIndex++}`);
      params.push(siteId);
    }
    if (isActive !== undefined) {
      updates.push(`is_active = $${paramIndex++}`);
      params.push(isActive);
    }
    
    if (updates.length === 0) {
      throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
    }
    
    updates.push('updated_at = NOW()');
    params.push(req.params.id);
    
    const result = await query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, email, full_name, role, site_id, is_active`,
      params
    );
    
    if (result.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const result = await query(
      'UPDATE users SET is_active = false, updated_at = NOW() WHERE id = $1 RETURNING id',
      [req.params.id]
    );
    
    if (result.length === 0) {
      throw new AppError('User not found', 404, 'NOT_FOUND');
    }
    
    res.json({ success: true, data: { message: 'User deactivated' } });
  } catch (error) {
    next(error);
  }
});

export default router;
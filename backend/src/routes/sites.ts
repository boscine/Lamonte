import { Router } from 'express';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { requireRole } from '../middleware/auth';
import { createSiteSchema, updateSiteSchema, paginationSchema, idParamSchema } from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireRole('hr_admin'));

router.get('/', validate(paginationSchema), async (req: AuthRequest, res, next) => {
  try {
    const { page, limit, search, sortBy, sortOrder } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (search) {
      whereClause += ` AND (name ILIKE $${paramIndex} OR code ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    const allowedSortFields = ['name', 'code', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'created_at';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    
    const countResult = await query(`SELECT COUNT(*) FROM sites ${whereClause}`, params);
    const total = parseInt(countResult[0].count);
    
    params.push(limit, offset);
    const sites = await query(
      `SELECT * FROM sites ${whereClause} ORDER BY ${sortField} ${sortDir} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      params
    );
    
    res.json({
      success: true,
      data: sites,
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', validate(createSiteSchema), async (req: AuthRequest, res, next) => {
  try {
    const { name, code, address } = req.body;
    
    const existing = await query('SELECT id FROM sites WHERE code = $1', [code.toUpperCase()]);
    if (existing.length > 0) {
      throw new AppError('Site code already exists', 409, 'CONFLICT');
    }
    
    const result = await query(
      'INSERT INTO sites (name, code, address) VALUES ($1, $2, $3) RETURNING *',
      [name, code.toUpperCase(), address]
    );
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const sites = await query('SELECT * FROM sites WHERE id = $1', [req.params.id]);
    if (sites.length === 0) throw new AppError('Site not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: sites[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', validate(updateSiteSchema), async (req: AuthRequest, res, next) => {
  try {
    const { name, address } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (name !== undefined) { updates.push(`name = $${paramIndex++}`); params.push(name); }
    if (address !== undefined) { updates.push(`address = $${paramIndex++}`); params.push(address); }
    
    if (updates.length === 0) throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
    
    updates.push('updated_at = NOW()');
    params.push(req.params.id);
    
    const result = await query(`UPDATE sites SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`, params);
    if (result.length === 0) throw new AppError('Site not found', 404, 'NOT_FOUND');
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
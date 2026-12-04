import { Router } from 'express';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { requireRole } from '../middleware/auth';
import { formRequestSchema, formRequestQuerySchema, updateFormRequestSchema, idParamSchema } from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireRole('hr_admin', 'hr_assistant', 'employee'));

router.get('/', validate(formRequestQuerySchema), async (req: AuthRequest, res, next) => {
  try {
    const { page, limit, search, siteId, status, formType, empId, sortBy, sortOrder } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.user?.role === 'employee') {
      whereClause += ` AND fr.submitted_by = $${paramIndex}`;
      params.push(req.user.id);
      paramIndex++;
    } else if (req.user?.role === 'branch_manager' && req.user?.siteId) {
      whereClause += ` AND fr.site_id = $${paramIndex}`;
      params.push(req.user.siteId);
      paramIndex++;
    } else if (siteId) {
      whereClause += ` AND fr.site_id = $${paramIndex}`;
      params.push(siteId);
      paramIndex++;
    }
    
    if (search) {
      whereClause += ` AND (fr.emp_id ILIKE $${paramIndex} OR fr.email ILIKE $${paramIndex} OR fr.form_type ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    if (status) {
      whereClause += ` AND fr.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (formType) {
      whereClause += ` AND fr.form_type = $${paramIndex}`;
      params.push(formType);
      paramIndex++;
    }
    
    if (empId) {
      whereClause += ` AND fr.emp_id = $${paramIndex}`;
      params.push(empId);
      paramIndex++;
    }
    
    const allowedSortFields = ['emp_id', 'email', 'form_type', 'status', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'created_at';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    
    const countResult = await query(`SELECT COUNT(*) FROM form_requests fr ${whereClause}`, params);
    const total = parseInt(countResult[0].count);
    
    params.push(limit, offset);
    const records = await query(
      `SELECT fr.*, s.code as site_code, sb.full_name as submitted_by_name, pb.full_name as processed_by_name
       FROM form_requests fr
       LEFT JOIN sites s ON fr.site_id = s.id
       LEFT JOIN users sb ON fr.submitted_by = sb.id
       LEFT JOIN users pb ON fr.processed_by = pb.id
       ${whereClause}
       ORDER BY fr.${sortField} ${sortDir}
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      params
    );
    
    res.json({
      success: true,
      data: records,
      meta: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', validate(formRequestSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, email, formType } = req.body;
    
    let siteId = req.body.siteId;
    if (!siteId && req.user?.siteId) {
      siteId = req.user.siteId;
    }
    
    const result = await query(
      `INSERT INTO form_requests (emp_id, email, form_type, site_id, submitted_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [empId, email.toLowerCase(), formType, siteId, req.user!.id]
    );
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const records = await query(
      `SELECT fr.*, s.code as site_code, sb.full_name as submitted_by_name, pb.full_name as processed_by_name
       FROM form_requests fr
       LEFT JOIN sites s ON fr.site_id = s.id
       LEFT JOIN users sb ON fr.submitted_by = sb.id
       LEFT JOIN users pb ON fr.processed_by = pb.id
       WHERE fr.id = $1`,
      [req.params.id]
    );
    if (records.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    
    const record = records[0];
    if (req.user?.role === 'employee' && record.submitted_by !== req.user.id) {
      throw new AppError('Not authorized', 403, 'FORBIDDEN');
    }
    
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', validate(updateFormRequestSchema), async (req: AuthRequest, res, next) => {
  try {
    if (!['hr_admin', 'hr_assistant'].includes(req.user!.role)) {
      throw new AppError('Not authorized to update status', 403, 'FORBIDDEN');
    }
    
    const { status, notes } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (status !== undefined) { updates.push(`status = $${paramIndex++}`); params.push(status); }
    if (notes !== undefined) { updates.push(`notes = $${paramIndex++}`); params.push(notes); }
    
    if (status) {
      updates.push(`processed_by = $${paramIndex++}`);
      updates.push(`processed_at = NOW()`);
      params.push(req.user!.id);
    }
    
    if (updates.length === 0) throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
    
    params.push(req.params.id);
    const result = await query(`UPDATE form_requests SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`, params);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    if (!['hr_admin', 'hr_assistant'].includes(req.user!.role)) {
      throw new AppError('Not authorized', 403, 'FORBIDDEN');
    }
    
    const result = await query('DELETE FROM form_requests WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: { message: 'Record deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
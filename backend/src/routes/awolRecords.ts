import { Router } from 'express';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { requireRole } from '../middleware/auth';
import { awolRecordSchema, awolRecordQuerySchema, awolReviewSchema, idParamSchema } from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireRole('hr_admin', 'hr_assistant'));

router.get('/', validate(awolRecordQuerySchema), async (req: AuthRequest, res, next) => {
  try {
    const { page, limit, search, siteId, status, empId, dateFrom, dateTo, sortBy, sortOrder } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.user?.role === 'branch_manager' && req.user?.siteId) {
      whereClause += ` AND ar.site_id = $${paramIndex}`;
      params.push(req.user.siteId);
      paramIndex++;
    } else if (siteId) {
      whereClause += ` AND ar.site_id = $${paramIndex}`;
      params.push(siteId);
      paramIndex++;
    }
    
    if (search) {
      whereClause += ` AND (ar.emp_id ILIKE $${paramIndex} OR ar.employee_name ILIKE $${paramIndex} OR ar.reason ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    if (status) {
      whereClause += ` AND ar.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (empId) {
      whereClause += ` AND ar.emp_id = $${paramIndex}`;
      params.push(empId);
      paramIndex++;
    }
    
    if (dateFrom) {
      whereClause += ` AND ar.awol_date >= $${paramIndex}`;
      params.push(dateFrom);
      paramIndex++;
    }
    
    if (dateTo) {
      whereClause += ` AND ar.awol_date <= $${paramIndex}`;
      params.push(dateTo);
      paramIndex++;
    }
    
    const allowedSortFields = ['emp_id', 'employee_name', 'awol_date', 'status', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'awol_date';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    
    const countResult = await query(`SELECT COUNT(*) FROM awol_records ar ${whereClause}`, params);
    const total = parseInt(countResult[0].count);
    
    params.push(limit, offset);
    const records = await query(
      `SELECT ar.*, s.code as site_code, r.full_name as reported_by_name, rv.full_name as reviewed_by_name
       FROM awol_records ar
       LEFT JOIN sites s ON ar.site_id = s.id
       LEFT JOIN users r ON ar.reported_by = r.id
       LEFT JOIN users rv ON ar.reviewed_by = rv.id
       ${whereClause}
       ORDER BY ar.${sortField} ${sortDir}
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

router.post('/', validate(awolRecordSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, employeeName, awolDate, reason, siteId } = req.body;
    
    const result = await query(
      `INSERT INTO awol_records (emp_id, employee_name, awol_date, reason, site_id, reported_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [empId, employeeName, awolDate, reason, siteId, req.user!.id]
    );
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const records = await query(
      `SELECT ar.*, s.code as site_code, r.full_name as reported_by_name, rv.full_name as reviewed_by_name
       FROM awol_records ar
       LEFT JOIN sites s ON ar.site_id = s.id
       LEFT JOIN users r ON ar.reported_by = r.id
       LEFT JOIN users rv ON ar.reviewed_by = rv.id
       WHERE ar.id = $1`,
      [req.params.id]
    );
    if (records.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: records[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', validate(awolRecordSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, employeeName, awolDate, reason, siteId } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (empId !== undefined) { updates.push(`emp_id = $${paramIndex++}`); params.push(empId); }
    if (employeeName !== undefined) { updates.push(`employee_name = $${paramIndex++}`); params.push(employeeName); }
    if (awolDate !== undefined) { updates.push(`awol_date = $${paramIndex++}`); params.push(awolDate); }
    if (reason !== undefined) { updates.push(`reason = $${paramIndex++}`); params.push(reason); }
    if (siteId !== undefined) { updates.push(`site_id = $${paramIndex++}`); params.push(siteId); }
    
    if (updates.length === 0) throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
    
    params.push(req.params.id);
    const result = await query(`UPDATE awol_records SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`, params);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/review', validate(awolReviewSchema), async (req: AuthRequest, res, next) => {
  try {
    const { status, notes } = req.body;
    
    const updates = ['status = $1', 'reviewed_by = $2', 'reviewed_at = NOW()'];
    const params = [status, req.user!.id];
    
    if (notes) {
      updates.push(`reason = COALESCE(reason || ' | Review: ', '') || $3`);
      params.push(notes);
    }
    
    params.push(req.params.id);
    
    const result = await query(
      `UPDATE awol_records SET ${updates.join(', ')} WHERE id = $${params.length} RETURNING *`,
      params
    );
    
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const result = await query('DELETE FROM awol_records WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: { message: 'Record deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
import { Router } from 'express';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { requireRole } from '../middleware/auth';
import { hrRecordSchema, hrRecordQuerySchema, idParamSchema } from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireRole('hr_admin', 'hr_assistant'));

router.get('/', validate(hrRecordQuerySchema), async (req: AuthRequest, res, next) => {
  try {
    const { page, limit, search, siteId, status, department, sortBy, sortOrder } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.user?.role === 'branch_manager' && req.user?.siteId) {
      whereClause += ` AND hr.site_id = $${paramIndex}`;
      params.push(req.user.siteId);
      paramIndex++;
    } else if (siteId) {
      whereClause += ` AND hr.site_id = $${paramIndex}`;
      params.push(siteId);
      paramIndex++;
    }
    
    if (search) {
      whereClause += ` AND (hr.emp_id ILIKE $${paramIndex} OR hr.employee_name ILIKE $${paramIndex} OR hr.department ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    if (status) {
      whereClause += ` AND hr.status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }
    
    if (department) {
      whereClause += ` AND hr.department = $${paramIndex}`;
      params.push(department);
      paramIndex++;
    }
    
    const allowedSortFields = ['emp_id', 'employee_name', 'department', 'position', 'status', 'hire_date', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'created_at';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    
    const countResult = await query(
      `SELECT COUNT(*) FROM hr_records hr ${whereClause}`,
      params
    );
    const total = parseInt(countResult[0].count);
    
    params.push(limit, offset);
    const records = await query(
      `SELECT hr.*, s.code as site_code, u.full_name as created_by_name
       FROM hr_records hr
       LEFT JOIN sites s ON hr.site_id = s.id
       LEFT JOIN users u ON hr.created_by = u.id
       ${whereClause}
       ORDER BY hr.${sortField} ${sortDir}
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

router.post('/', validate(hrRecordSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, employeeName, department, position, siteId, status, hireDate } = req.body;
    
    const existing = await query('SELECT id FROM hr_records WHERE emp_id = $1 AND site_id = $2', [empId, siteId]);
    if (existing.length > 0) {
      throw new AppError('Employee ID already exists for this site', 409, 'CONFLICT');
    }
    
    const result = await query(
      `INSERT INTO hr_records (emp_id, employee_name, department, position, site_id, status, hire_date, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [empId, employeeName, department, position, siteId, status || 'active', hireDate || null, req.user!.id]
    );
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const records = await query(
      `SELECT hr.*, s.code as site_code, u.full_name as created_by_name
       FROM hr_records hr
       LEFT JOIN sites s ON hr.site_id = s.id
       LEFT JOIN users u ON hr.created_by = u.id
       WHERE hr.id = $1`,
      [req.params.id]
    );
    if (records.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: records[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', validate(hrRecordSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, employeeName, department, position, siteId, status, hireDate } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (empId !== undefined) { updates.push(`emp_id = $${paramIndex++}`); params.push(empId); }
    if (employeeName !== undefined) { updates.push(`employee_name = $${paramIndex++}`); params.push(employeeName); }
    if (department !== undefined) { updates.push(`department = $${paramIndex++}`); params.push(department); }
    if (position !== undefined) { updates.push(`position = $${paramIndex++}`); params.push(position); }
    if (siteId !== undefined) { updates.push(`site_id = $${paramIndex++}`); params.push(siteId); }
    if (status !== undefined) { updates.push(`status = $${paramIndex++}`); params.push(status); }
    if (hireDate !== undefined) { updates.push(`hire_date = $${paramIndex++}`); params.push(hireDate); }
    
    if (updates.length === 0) throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
    
    params.push(req.params.id);
    const result = await query(`UPDATE hr_records SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`, params);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const result = await query('DELETE FROM hr_records WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: { message: 'Record deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
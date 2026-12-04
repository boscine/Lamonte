import { Router } from 'express';
import { query } from '../config/database';
import { AppError } from '../middleware/errorHandler';
import { validate } from '../middleware/validate';
import { requireRole } from '../middleware/auth';
import { jobDataSchema, jobDataQuerySchema, idParamSchema } from '../validations/schemas';
import { AuthRequest } from '../middleware/auth';

const router = Router();

router.use(requireRole('hr_admin', 'hr_assistant'));

router.get('/', validate(jobDataQuerySchema), async (req: AuthRequest, res, next) => {
  try {
    const { page, limit, search, siteId, empId, jobCode, employmentType, sortBy, sortOrder } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let whereClause = 'WHERE 1=1';
    const params: any[] = [];
    let paramIndex = 1;
    
    if (req.user?.role === 'branch_manager' && req.user?.siteId) {
      whereClause += ` AND jd.site_id = $${paramIndex}`;
      params.push(req.user.siteId);
      paramIndex++;
    } else if (siteId) {
      whereClause += ` AND jd.site_id = $${paramIndex}`;
      params.push(siteId);
      paramIndex++;
    }
    
    if (search) {
      whereClause += ` AND (jd.emp_id ILIKE $${paramIndex} OR jd.job_title ILIKE $${paramIndex} OR jd.job_code ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }
    
    if (empId) {
      whereClause += ` AND jd.emp_id = $${paramIndex}`;
      params.push(empId);
      paramIndex++;
    }
    
    if (jobCode) {
      whereClause += ` AND jd.job_code = $${paramIndex}`;
      params.push(jobCode);
      paramIndex++;
    }
    
    if (employmentType) {
      whereClause += ` AND jd.employment_type = $${paramIndex}`;
      params.push(employmentType);
      paramIndex++;
    }
    
    const allowedSortFields = ['emp_id', 'job_code', 'job_title', 'salary_grade', 'employment_type', 'effective_date', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy as string) ? sortBy : 'created_at';
    const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';
    
    const countResult = await query(`SELECT COUNT(*) FROM job_data jd ${whereClause}`, params);
    const total = parseInt(countResult[0].count);
    
    params.push(limit, offset);
    const records = await query(
      `SELECT jd.*, s.code as site_code
       FROM job_data jd
       LEFT JOIN sites s ON jd.site_id = s.id
       ${whereClause}
       ORDER BY jd.${sortField} ${sortDir}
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

router.post('/', validate(jobDataSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, jobCode, jobTitle, salaryGrade, employmentType, siteId, effectiveDate } = req.body;
    
    const result = await query(
      `INSERT INTO job_data (emp_id, job_code, job_title, salary_grade, employment_type, site_id, effective_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [empId, jobCode, jobTitle, salaryGrade, employmentType, siteId, effectiveDate || null]
    );
    
    res.status(201).json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const records = await query(
      `SELECT jd.*, s.code as site_code FROM job_data jd LEFT JOIN sites s ON jd.site_id = s.id WHERE jd.id = $1`,
      [req.params.id]
    );
    if (records.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: records[0] });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', validate(jobDataSchema), async (req: AuthRequest, res, next) => {
  try {
    const { empId, jobCode, jobTitle, salaryGrade, employmentType, siteId, effectiveDate } = req.body;
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;
    
    if (empId !== undefined) { updates.push(`emp_id = $${paramIndex++}`); params.push(empId); }
    if (jobCode !== undefined) { updates.push(`job_code = $${paramIndex++}`); params.push(jobCode); }
    if (jobTitle !== undefined) { updates.push(`job_title = $${paramIndex++}`); params.push(jobTitle); }
    if (salaryGrade !== undefined) { updates.push(`salary_grade = $${paramIndex++}`); params.push(salaryGrade); }
    if (employmentType !== undefined) { updates.push(`employment_type = $${paramIndex++}`); params.push(employmentType); }
    if (siteId !== undefined) { updates.push(`site_id = $${paramIndex++}`); params.push(siteId); }
    if (effectiveDate !== undefined) { updates.push(`effective_date = $${paramIndex++}`); params.push(effectiveDate); }
    
    if (updates.length === 0) throw new AppError('No fields to update', 400, 'VALIDATION_ERROR');
    
    params.push(req.params.id);
    const result = await query(`UPDATE job_data SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`, params);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    
    res.json({ success: true, data: result[0] });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', validate(idParamSchema), async (req: AuthRequest, res, next) => {
  try {
    const result = await query('DELETE FROM job_data WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.length === 0) throw new AppError('Record not found', 404, 'NOT_FOUND');
    res.json({ success: true, data: { message: 'Record deleted' } });
  } catch (error) {
    next(error);
  }
});

export default router;
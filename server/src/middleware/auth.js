import jwt from 'jsonwebtoken';

/**
 * Verifies JWT Bearer token for Small Council (Admin) routes.
 */
export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Royal seal (token) required.' });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'maffick26_valyrian_steel_secret_change_in_prod'
    );
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired royal seal.' });
  }
}

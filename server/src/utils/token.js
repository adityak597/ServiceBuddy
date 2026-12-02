import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT token
 * @param {string} userId - User's MongoDB _id
 * @param {string} role - User's role
 * @returns {string} JWT token string
 */
export const generateToken = (userId, role = 'customer') => {
  const secret = process.env.JWT_SECRET || 'servicebuddy_fallback_jwt_secret_dev';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  return jwt.sign(
    { id: userId, role },
    secret,
    { expiresIn }
  );
};

/**
 * Validation utility functions
 */

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export const isValidPassword = (password: string): boolean => {
  if (password.length < 8) return false;

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  return hasUpperCase && hasLowerCase && hasNumber;
};

/**
 * Validate phone number format
 * Accepts Nigerian phone numbers:
 * - Starting with 0: 09161275489, 08012345678
 * - International: +2349161275489, 2349161275489
 * - Other international: +1234567890
 */
export const isValidPhone = (phone: string): boolean => {
  // Remove spaces and dashes
  const cleanPhone = phone.replace(/[\s-]/g, '');

  // Nigerian format starting with 0 (11 digits)
  const nigerianLocal = /^0[789]\d{9}$/;

  // International format with + or without
  const international = /^\+?[1-9]\d{1,14}$/;

  return nigerianLocal.test(cleanPhone) || international.test(cleanPhone);
};

/**
 * Sanitize string input (prevent XSS)
 */
export const sanitizeString = (input: string): string => {
  return input
    .replace(/[<>]/g, '')
    .trim();
};

/**
 * Validate user type
 */
export const isValidUserType = (type: string): boolean => {
  return ['customer', 'professional', 'admin'].includes(type);
};

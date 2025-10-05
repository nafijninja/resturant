export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateEmail(email: string): ValidationResult {
  if (!email) {
    return { isValid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true };
}

export function validatePhone(phone: string): ValidationResult {
  if (!phone) {
    return { isValid: false, error: 'Phone number is required' };
  }

  const phoneRegex = /^01[0-9]{9}$/;
  if (!phoneRegex.test(phone)) {
    return { isValid: false, error: 'Please enter a valid phone number (11 digits starting with 01)' };
  }

  return { isValid: true };
}

export function validateRequired(value: string, fieldName: string): ValidationResult {
  if (!value || value.trim() === '') {
    return { isValid: false, error: `${fieldName} is required` };
  }

  return { isValid: true };
}

export function validateMinLength(value: string, minLength: number, fieldName: string): ValidationResult {
  if (!value || value.length < minLength) {
    return { isValid: false, error: `${fieldName} must be at least ${minLength} characters` };
  }

  return { isValid: true };
}

export function validateMaxLength(value: string, maxLength: number, fieldName: string): ValidationResult {
  if (value && value.length > maxLength) {
    return { isValid: false, error: `${fieldName} must not exceed ${maxLength} characters` };
  }

  return { isValid: true };
}

export function validateNumber(value: string, fieldName: string): ValidationResult {
  if (!value) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const num = Number(value);
  if (isNaN(num)) {
    return { isValid: false, error: `${fieldName} must be a valid number` };
  }

  return { isValid: true };
}

export function validatePositiveNumber(value: string | number, fieldName: string): ValidationResult {
  const num = typeof value === 'string' ? Number(value) : value;

  if (isNaN(num)) {
    return { isValid: false, error: `${fieldName} must be a valid number` };
  }

  if (num <= 0) {
    return { isValid: false, error: `${fieldName} must be greater than zero` };
  }

  return { isValid: true };
}

export function validateDate(dateStr: string, fieldName: string): ValidationResult {
  if (!dateStr) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return { isValid: false, error: `Please enter a valid ${fieldName.toLowerCase()}` };
  }

  return { isValid: true };
}

export function validateFutureDate(dateStr: string, fieldName: string): ValidationResult {
  const dateValidation = validateDate(dateStr, fieldName);
  if (!dateValidation.isValid) {
    return dateValidation;
  }

  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date < today) {
    return { isValid: false, error: `${fieldName} must be today or in the future` };
  }

  return { isValid: true };
}

export function validateBkashNumber(bkashNumber: string): ValidationResult {
  if (!bkashNumber) {
    return { isValid: false, error: 'bKash number is required' };
  }

  const bkashRegex = /^01[0-9]{9}$/;
  if (!bkashRegex.test(bkashNumber)) {
    return { isValid: false, error: 'Please enter a valid bKash number (11 digits starting with 01)' };
  }

  return { isValid: true };
}

export function validateTransactionId(transactionId: string): ValidationResult {
  if (!transactionId) {
    return { isValid: false, error: 'Transaction ID is required' };
  }

  if (transactionId.length < 5) {
    return { isValid: false, error: 'Transaction ID must be at least 5 characters' };
  }

  return { isValid: true };
}

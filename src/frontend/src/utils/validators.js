const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return {
    isValid: regex.test(email),
    message: regex.test(email) ? '' : 'Please enter a valid email address',
  };
};

const validatePassword = (password) => {
  const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
  if (!regex.test(password)) {
    return {
      isValid: false,
      message: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character',
    };
  }
  return { isValid: true, message: '' };
};

const validatePhone = (phone) => {
  const regex = /^[0-9]{10}$/;
  return {
    isValid: regex.test(phone),
    message: regex.test(phone) ? '' : 'Phone number must be exactly 10 digits',
  };
};

const validateRequired = (value) => {
  return {
    isValid: value && value.trim() !== '',
    message: value && value.trim() !== '' ? '' : 'This field is required',
  };
};

const validatePasswordMatch = (password, confirmPassword) => {
  return {
    isValid: password === confirmPassword,
    message: password === confirmPassword ? '' : 'Passwords do not match',
  };
};

const validateFileType = (file) => {
  const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  return {
    isValid: file && allowedTypes.includes(file.type),
    message: file && allowedTypes.includes(file.type) ? '' : 'Only PDF and DOC/DOCX files are allowed',
  };
};

const validateFileSize = (file) => {
  const maxSize = 5 * 1024 * 1024; // 5MB
  return {
    isValid: file && file.size <= maxSize,
    message: file && file.size <= maxSize ? '' : 'File size must not exceed 5MB',
  };
};

const validateUrl = (url) => {
  const regex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
  return {
    isValid: regex.test(url),
    message: regex.test(url) ? '' : 'Please enter a valid URL',
  };
};

const validatePercentage = (percentage) => {
  const num = parseFloat(percentage);
  const isValid = !isNaN(num) && num >= 0 && num <= 100;
  return {
    isValid,
    message: isValid ? '' : 'Percentage must be between 0 and 100',
  };
};

const validateCGPA = (cgpa) => {
  const num = parseFloat(cgpa);
  const isValid = !isNaN(num) && num >= 0 && num <= 10;
  return {
    isValid,
    message: isValid ? '' : 'CGPA must be between 0.0 and 10.0',
  };
};

const validateDate = (date, minAge = 16) => {
  if (!date) {
    return { isValid: false, message: 'Date is required' };
  }

  const selectedDate = new Date(date);
  const today = new Date();
  const age = today.getFullYear() - selectedDate.getFullYear();
  const isFutureDate = selectedDate > today;

  if (isFutureDate) {
    return { isValid: false, message: 'Date cannot be in the future' };
  }

  if (age < minAge) {
    return { isValid: false, message: `You must be at least ${minAge} years old` };
  }

  return { isValid: true, message: '' };
};

export {
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
  validatePasswordMatch,
  validateFileType,
  validateFileSize,
  validateUrl,
  validatePercentage,
  validateCGPA,
  validateDate,
};

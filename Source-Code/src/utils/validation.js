/**
 * Form validation helpers for authentication and practice session forms.
 * (Prompts 6 & 15)
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function validateEmail(email) {
  const value = typeof email === 'string' ? email.trim() : '';
  if (!value) return 'Email is required.';
  if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email address.';
  return '';
}

export function validatePassword(password) {
  const value = typeof password === 'string' ? password : '';
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  const value = typeof confirmPassword === 'string' ? confirmPassword : '';
  if (!value) return 'Please confirm your password.';
  if (value !== password) return 'Passwords do not match.';
  return '';
}

export function validateName(name) {
  const value = typeof name === 'string' ? name.trim() : '';
  if (!value) return 'Name is required.';
  if (value.length < 2) return 'Name must be at least 2 characters.';
  return '';
}

export function validateLoginForm({ email = '', password = '' } = {}) {
  const errors = {
    email: validateEmail(email),
    password: validatePassword(password),
  };
  return {
    isValid: !errors.email && !errors.password,
    errors,
  };
}

export function validateRegisterForm({
  name = '',
  email = '',
  password = '',
  confirmPassword = '',
} = {}) {
  const errors = {
    name: validateName(name),
    email: validateEmail(email),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
  };
  return {
    isValid: !errors.name && !errors.email && !errors.password && !errors.confirmPassword,
    errors,
  };
}

export function isValidCalendarDate(dateString) {
  if (typeof dateString !== 'string') return false;
  const trimmed = dateString.trim();
  const match = DATE_ONLY_REGEX.exec(trimmed);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }
  const parsed = new Date(trimmed);
  return !Number.isNaN(parsed.getTime());
}

export function validateSessionForm({
  skillName = '',
  sessionTitle = '',
  duration = '',
  sessionDate = '',
} = {}) {
  const errors = {
    skillName: '',
    sessionTitle: '',
    duration: '',
    sessionDate: '',
  };

  if (typeof skillName !== 'string' || !skillName.trim()) {
    errors.skillName = 'Skill name is required.';
  }

  if (typeof sessionTitle !== 'string' || !sessionTitle.trim()) {
    errors.sessionTitle = 'Session title is required.';
  }

  if (duration !== '' && duration !== null && duration !== undefined) {
    const parsedDuration = Number(duration);
    if (!Number.isFinite(parsedDuration) || parsedDuration < 0) {
      errors.duration = 'Duration must be a valid non-negative number of minutes.';
    } else if (parsedDuration > 1440) {
      errors.duration = 'Duration seems too long (max 1440 minutes).';
    }
  }

  if (sessionDate && !isValidCalendarDate(sessionDate)) {
    errors.sessionDate = 'Please enter a valid date in YYYY-MM-DD format.';
  }

  return {
    isValid:
      !errors.skillName &&
      !errors.sessionTitle &&
      !errors.duration &&
      !errors.sessionDate,
    errors,
  };
}

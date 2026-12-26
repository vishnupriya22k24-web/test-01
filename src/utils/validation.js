/**
 * Authentication form validation utilities for LittleCoders.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name) {
  if (!name || !name.trim()) {
    return 'Student name is required.';
  }
  return null;
}

export function validateUsername(username) {
  if (!username || !username.trim()) {
    return 'Username is required.';
  }
  return null;
}

export function validateEmail(email) {
  if (!email || !email.trim()) {
    return 'Email is required.';
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateAge(age) {
  if (age === '' || age === null || age === undefined) {
    return 'Age is required.';
  }
  const numericAge = Number(age);
  if (!Number.isInteger(numericAge) || numericAge < 8 || numericAge > 14) {
    return 'Age must be between 8 and 14.';
  }
  return null;
}

export function validatePassword(password) {
  if (!password) {
    return 'Password is required.';
  }
  if (password.length < 6) {
    return 'Password must contain at least 6 characters.';
  }
  return null;
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

export function validateRegisterForm({
  name,
  username,
  email,
  age,
  password,
  confirmPassword,
}) {
  const errors = {
    name: validateName(name),
    username: validateUsername(username),
    email: validateEmail(email),
    age: validateAge(age),
    password: validatePassword(password),
    confirmPassword: validateConfirmPassword(password, confirmPassword),
  };

  const isValid = Object.values(errors).every((err) => err === null);
  return { errors, isValid };
}

export function validateLoginForm({ identifier, password }) {
  const errors = {
    identifier:
      !identifier || !identifier.trim()
        ? 'Email or username is required.'
        : null,
    password: validatePassword(password),
  };

  const isValid = Object.values(errors).every((err) => err === null);
  return { errors, isValid };
}

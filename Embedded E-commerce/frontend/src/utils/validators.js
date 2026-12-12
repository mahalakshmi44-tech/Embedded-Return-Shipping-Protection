export function validateRegistration({ name, email, password }) {
  const errors = {};
  const trimmedName = (name || '').trim();
  const trimmedEmail = (email || '').trim();

  if (!trimmedName) {
    errors.name = 'Name is required.';
  } else if (trimmedName.length < 2 || trimmedName.length > 120) {
    errors.name = 'Name must be between 2 and 120 characters.';
  }

  if (!trimmedEmail) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters.';
  } else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
    errors.password = 'Password must contain at least one letter and one number.';
  }

  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!(email || '').trim()) {
    errors.email = 'Email is required.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  }
  return errors;
}

// Client-side rules for the student form. The server (server/models/Student.js)
// enforces the same rules, so keep the two in sync.
import { COURSES } from '../constants/courses';

export const LIMITS = {
  name: { min: 2, max: 50 },
  email: { max: 254 },
  age: { min: 5, max: 100 },
  phone: { minDigits: 10, maxDigits: 15, maxLength: 18 },
};

export const PATTERNS = {
  name: /^[A-Za-z][A-Za-z\s.'-]*$/,
  email:
    /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/,
  phone: /^\+?[0-9][0-9\s-]*$/,
};

// What each field accepts while typing; shown when a key is blocked.
export const ALLOWED_HINT = {
  name: "Only letters, spaces and . ' - are allowed",
  email: 'Only letters, numbers and . _ % + - @ are allowed (no spaces)',
  age: 'Only numbers are allowed',
  phone: 'Only numbers, spaces, - and a leading + are allowed',
};

const collapseSpaces = (v) => v.replace(/^\s+/, '').replace(/\s{2,}/g, ' ');

// Strip characters a field can never contain. Runs on every keystroke and paste.
export const SANITIZERS = {
  name: (v) => collapseSpaces(v.replace(/[^A-Za-z\s.'-]/g, '')).slice(0, LIMITS.name.max),
  email: (v) => {
    const cleaned = v.replace(/[^A-Za-z0-9._%+\-@]/g, '').toLowerCase();
    const at = cleaned.indexOf('@');
    // Allow only one "@"
    const single = at === -1 ? cleaned : cleaned.slice(0, at + 1) + cleaned.slice(at + 1).replace(/@/g, '');
    return single.slice(0, LIMITS.email.max);
  },
  age: (v) => v.replace(/\D/g, '').slice(0, 3),
  phone: (v) =>
    v
      .replace(/[^\d\s+-]/g, '')
      .replace(/(?!^)\+/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/-{2,}/g, '-')
      .slice(0, LIMITS.phone.maxLength),
};

export function validate(values) {
  const errors = {};

  // Name
  const name = values.name.trim();
  const letters = (name.match(/[A-Za-z]/g) ?? []).length;
  if (!name) errors.name = 'Name is required';
  else if (!PATTERNS.name.test(name)) errors.name = 'Name must start with a letter and contain only letters, spaces, . \' -';
  else if (letters < LIMITS.name.min) errors.name = `Name must contain at least ${LIMITS.name.min} letters`;
  else if (name.length > LIMITS.name.max) errors.name = `Name must be at most ${LIMITS.name.max} characters`;
  else if (/[.'-]{2,}/.test(name)) errors.name = 'Name cannot have repeated symbols';

  // Email
  const email = values.email.trim();
  if (!email) errors.email = 'Email is required';
  else if (!email.includes('@')) errors.email = 'Email must contain "@"';
  else if (email.includes('..')) errors.email = 'Email cannot contain consecutive dots';
  else if (!PATTERNS.email.test(email)) errors.email = 'Enter a valid email, e.g. name@example.com';

  // Age
  if (values.age === '') errors.age = 'Age is required';
  else {
    const age = Number(values.age);
    if (!/^\d+$/.test(values.age)) errors.age = 'Age must be a whole number';
    else if (age < LIMITS.age.min || age > LIMITS.age.max)
      errors.age = `Age must be between ${LIMITS.age.min} and ${LIMITS.age.max}`;
  }

  // Course (dropdown)
  if (!values.course) errors.course = 'Please select a course';
  else if (!COURSES.includes(values.course)) errors.course = 'Please select a valid course from the list';

  // Phone (required)
  const phone = values.phone.trim();
  const digits = phone.replace(/\D/g, '').length;
  if (!phone) errors.phone = 'Phone number is required';
  else if (!PATTERNS.phone.test(phone)) errors.phone = 'Phone can contain only numbers, spaces, - and a leading +';
  else if (digits < LIMITS.phone.minDigits || digits > LIMITS.phone.maxDigits)
    errors.phone = `Phone must have ${LIMITS.phone.minDigits}–${LIMITS.phone.maxDigits} digits`;

  return errors;
}

// Final clean-up before sending to the API.
export const normalize = (values) => ({
  name: values.name.trim().replace(/\s+/g, ' '),
  email: values.email.trim().toLowerCase(),
  age: Number(values.age),
  course: values.course,
  phone: values.phone.trim().replace(/\s+/g, ' '),
});

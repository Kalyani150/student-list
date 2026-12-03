import { useRef, useState } from 'react';
import { BookIcon, CalendarIcon, LockIcon, MailIcon, PhoneIcon, UserIcon, AlertIcon } from './Icons';
import CourseSelect from './CourseSelect';
import { ALLOWED_HINT, LIMITS, SANITIZERS, normalize, validate } from '../utils/validation';
import { COURSE_GROUPS, COURSES } from '../constants/courses';

const EMPTY = { name: '', email: '', age: '', course: '', phone: '' };
const PASSWORD_MIN = 8;

const validatePassword = (values) => {
  const errors = {};
  if (!values.password) errors.password = 'Password is required';
  else if (values.password.length < PASSWORD_MIN) errors.password = `Password must be at least ${PASSWORD_MIN} characters`;
  if (!values.confirm) errors.confirm = 'Please confirm your password';
  else if (values.password && values.confirm !== values.password) errors.confirm = 'Passwords do not match';
  return errors;
};

function Field({ label, name, error, notice, hint, required, icon: Icon, counter, options, onSelect, ...props }) {
  const describedBy = error ? `${name}-error` : notice ? `${name}-notice` : hint ? `${name}-hint` : undefined;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <label htmlFor={name} className="text-sm font-medium text-slate-700">
          {label} {required ? <span className="text-rose-500">*</span> : <span className="text-xs font-normal text-slate-400">(optional)</span>}
        </label>
        {counter && <span className="text-xs tabular-nums text-slate-400">{counter}</span>}
      </div>
      <div className="relative">
        {!options && (
          <span
            className={`pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 ${
              error ? 'text-rose-400' : 'text-slate-400'
            }`}
          >
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        {options ? (
          <CourseSelect
            id={name}
            name={name}
            value={props.value}
            groups={options}
            placeholder={props.placeholder}
            error={error}
            describedBy={describedBy}
            onChange={onSelect}
            onBlur={props.onBlur}
          />
        ) : (
          <input
            id={name}
            name={name}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            autoComplete="off"
            className={`block w-full rounded-lg border bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
              error
                ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
                : 'border-slate-300 hover:border-slate-400 focus:border-indigo-500 focus:ring-indigo-100'
            }`}
            {...props}
          />
        )}
      </div>
      {error ? (
        <p id={`${name}-error`} className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600">
          <AlertIcon className="h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      ) : notice ? (
        <p id={`${name}-notice`} role="status" className="mt-1.5 text-xs font-medium text-amber-600">
          {notice}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="mt-1.5 text-xs text-slate-400">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

// withPassword: adds password + confirm fields (student registration).
export default function StudentForm({ editing, onSubmit, onCancel, withPassword = false, submitLabel }) {
  const validateAll = (v) => (withPassword ? { ...validate(v), ...validatePassword(v) } : validate(v));
  const [values, setValues] = useState(() =>
    editing
      ? {
          name: editing.name,
          email: editing.email,
          age: String(editing.age),
          // Older records may hold a course that's no longer offered: make the user pick again
          course: COURSES.includes(editing.course) ? editing.course : '',
          phone: editing.phone ?? '',
        }
      : withPassword
        ? { ...EMPTY, password: '', confirm: '' }
        : EMPTY
  );
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [notices, setNotices] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const noticeTimers = useRef({});

  const showNotice = (name, message) => {
    clearTimeout(noticeTimers.current[name]);
    setNotices((n) => ({ ...n, [name]: message }));
    noticeTimers.current[name] = setTimeout(() => setNotices((n) => ({ ...n, [name]: '' })), 2500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const sanitize = SANITIZERS[name];
    const clean = sanitize ? sanitize(value) : value;
    // Something was typed/pasted that the field can't accept
    if (sanitize && clean.length < value.length && value.length > values[name].length) {
      showNotice(name, ALLOWED_HINT[name]);
    }
    const next = { ...values, [name]: clean };
    setValues(next);
    if (touched[name]) setErrors(validateAll(next));
  };

  // A dropdown choice is final, so validate it right away
  const handleSelect = (name) => (value) => {
    const next = { ...values, [name]: value };
    setValues(next);
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors(validateAll(next));
  };

  const markTouched = (name) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors(validateAll(values));
  };

  const handleBlur = (e) => markTouched(e.target.name);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateAll(values);
    setErrors(clientErrors);
    setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])));
    if (Object.keys(clientErrors).length) {
      document.getElementById(Object.keys(clientErrors)[0])?.focus();
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit(withPassword ? { ...normalize(values), password: values.password } : normalize(values));
    } catch (err) {
      setFormError(err.message);
      if (err.errors) setErrors((prev) => ({ ...prev, ...err.errors }));
      setSubmitting(false);
    }
  };

  const fieldProps = (name) => ({
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: touched[name] ? errors[name] : undefined,
    notice: notices[name],
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4 px-6 py-5">
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </div>
        )}

        <Field
          label="Full name"
          icon={UserIcon}
          required
          placeholder="Jane Doe"
          autoFocus
          maxLength={LIMITS.name.max}
          counter={`${values.name.length}/${LIMITS.name.max}`}
          hint="Letters only, e.g. Priya Reddy"
          {...fieldProps('name')}
        />
        <Field
          label="Email address"
          icon={MailIcon}
          type="email"
          inputMode="email"
          required
          placeholder="jane@example.com"
          maxLength={LIMITS.email.max}
          hint="e.g. name@example.com"
          {...fieldProps('email')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Age"
            icon={CalendarIcon}
            type="text"
            inputMode="numeric"
            required
            placeholder="20"
            maxLength={3}
            hint={`${LIMITS.age.min}–${LIMITS.age.max} years`}
            {...fieldProps('age')}
          />
          <Field
            label="Phone"
            icon={PhoneIcon}
            required
            type="tel"
            inputMode="tel"
            placeholder="+91 98765 43210"
            maxLength={LIMITS.phone.maxLength}
            hint={`${LIMITS.phone.minDigits}–${LIMITS.phone.maxDigits} digits`}
            {...fieldProps('phone')}
          />
        </div>
        <Field
          label="Course"
          icon={BookIcon}
          required
          placeholder="Select a course"
          options={COURSE_GROUPS}
          hint="Choose from the list of offered courses"
          {...fieldProps('course')}
          onSelect={handleSelect('course')}
          onBlur={() => markTouched('course')}
        />
        {withPassword && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Password"
              icon={LockIcon}
              type="password"
              required
              autoComplete="new-password"
              placeholder="••••••••"
              hint={`At least ${PASSWORD_MIN} characters`}
              {...fieldProps('password')}
            />
            <Field
              label="Confirm password"
              icon={LockIcon}
              type="password"
              required
              autoComplete="new-password"
              placeholder="••••••••"
              hint="Type the same password again"
              {...fieldProps('confirm')}
            />
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
        {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
          {submitting ? 'Saving…' : submitLabel || (editing ? 'Save changes' : 'Add student')}
        </button>
      </div>
    </form>
  );
}

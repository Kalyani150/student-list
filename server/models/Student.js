import mongoose from 'mongoose';
import { COURSES } from '../constants/courses.js';

// Keep these rules in sync with src/utils/validation.js on the frontend.
const NAME_RE = /^[A-Za-z][A-Za-z\s.'-]*$/;
const EMAIL_RE =
  /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]*$/;

const collapse = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : v);

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      set: collapse,
      maxlength: [50, 'Name must be at most 50 characters'],
      validate: [
        {
          validator: (v) => NAME_RE.test(v),
          message: "Name must start with a letter and contain only letters, spaces, . ' -",
        },
        {
          validator: (v) => (v.match(/[A-Za-z]/g) ?? []).length >= 2,
          message: 'Name must contain at least 2 letters',
        },
        { validator: (v) => !/[.'-]{2,}/.test(v), message: 'Name cannot have repeated symbols' },
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: [254, 'Email is too long'],
      validate: {
        validator: (v) => !v.includes('..') && EMAIL_RE.test(v),
        message: 'Enter a valid email, e.g. name@example.com',
      },
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [5, 'Age must be between 5 and 100'],
      max: [100, 'Age must be between 5 and 100'],
      validate: { validator: Number.isInteger, message: 'Age must be a whole number' },
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      set: collapse,
      enum: { values: COURSES, message: 'Please select a valid course from the list' },
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      set: collapse,
      validate: {
        validator: (v) => {
          const digits = v.replace(/\D/g, '').length;
          return PHONE_RE.test(v) && digits >= 10 && digits <= 15;
        },
        message: 'Phone must have 10–15 digits (numbers, spaces, - and a leading + only)',
      },
    },
    // scrypt hash, set only for students who registered themselves. Never sent to clients.
    password: { type: String, select: false },
    // Password reset: sha256 of the emailed token, and when it stops working.
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.resetTokenHash;
        delete ret.resetTokenExpires;
        return ret;
      },
    },
  }
);

export default mongoose.model('Student', studentSchema);

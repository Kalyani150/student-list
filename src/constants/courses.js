// Courses offered, grouped for the dropdown.
// Keep in sync with server/constants/courses.js (the server only accepts these).
export const COURSE_GROUPS = [
  {
    label: 'Engineering',
    courses: ['B.Tech (CSE)', 'B.Tech (ECE)', 'B.Tech (EEE)', 'B.Tech (Mechanical)', 'B.Tech (Civil)', 'B.Tech (IT)'],
  },
  {
    label: 'Computer Applications & Science',
    courses: ['BCA', 'B.Sc (Computer Science)', 'B.Sc (Mathematics)', 'B.Sc (Physics)'],
  },
  { label: 'Commerce & Management', courses: ['B.Com', 'BBA'] },
  { label: 'Arts', courses: ['B.A. (English)', 'B.A. (Economics)'] },
  { label: 'Postgraduate', courses: ['M.Tech', 'MCA', 'MBA', 'M.Sc', 'M.Com'] },
];

export const COURSES = COURSE_GROUPS.flatMap((g) => g.courses);

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// "Priya Reddy" -> "PR", "admin@example.com" -> "AD"
export const initialsOf = (name) => {
  const words = String(name || 'Admin').trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
};

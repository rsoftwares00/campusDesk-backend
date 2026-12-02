export function sanitizeString(val, maxLen = 500) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

export function isPlainSafeString(val) {
  return typeof val === 'string' && !val.startsWith('$');
}

export function sanitizeUser(user) {
  if (!user) return null;
  const u = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete u.passwordHash;
  delete u.resetTokenHash;
  delete u.resetTokenExpires;
  return {
    _id: String(u._id),
    name: u.name || '',
    email: u.email || '',
    username: u.username || '',
    phone: u.phone || '',
    department: u.department || 'Computer Science',
    role: u.role || 'student',
    avatar: u.avatar || { url: '', publicId: '' },
    createdAt: u.createdAt,
  };
}

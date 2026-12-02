import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { uploadMediaBuffer } from '../config/cloudinary.js';
import { sendMailSafe } from '../config/mailer.js';
import { store, createResetToken } from '../utils/dataStore.js';
import {
  signAuthToken,
  verifyAuthToken,
  parseCookies,
  setSessionCookie,
  clearSessionCookie,
  SESSION_COOKIE_NAME,
} from '../utils/token.js';
import { ok, fail } from '../utils/response.js';
import { sanitizeString, sanitizeUser } from '../utils/sanitize.js';
import { welcomeEmailTemplate } from '../utils/emailTemplates.js';

export async function getBootstrapStatus(_req, res, next) {
  try {
    const adminCount = await store.users.countAdmins();
    return ok(res, {
      adminClaimed: adminCount > 0,
      requiresPasscode: Boolean(env.ADMIN_BOOTSTRAP_PASSCODE),
    });
  } catch (err) {
    next(err);
  }
}

export async function bootstrapAdmin(req, res, next) {
  try {
    const adminCount = await store.users.countAdmins();
    const passcode = sanitizeString(req.body.passcode, 120);

    if (env.ADMIN_BOOTSTRAP_PASSCODE) {
      if (!passcode || passcode !== env.ADMIN_BOOTSTRAP_PASSCODE) {
        return fail(res, 'Invalid admin setup passcode.', 403);
      }
    } else if (adminCount > 0) {
      return fail(res, 'Admin workspace has already been claimed.', 403);
    }

    const name = sanitizeString(req.body.name, 100);
    const email = sanitizeString(req.body.email, 150).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || !email || password.length < 6) {
      return fail(res, 'Name, valid email, and password (min 6 chars) are required.', 400);
    }

    const existing = await store.users.findByEmail(email);
    if (existing) {
      return fail(res, 'An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const adminUser = await store.users.create({
      name,
      email,
      username: email.split('@')[0],
      department: 'Campus Administration',
      role: 'admin',
      passwordHash,
    });

    const token = signAuthToken(adminUser);
    setSessionCookie(req, res, token);
    return ok(
      res,
      { user: sanitizeUser(adminUser), token },
      'Admin account configured successfully.',
      201
    );
  } catch (err) {
    next(err);
  }
}

export async function register(req, res, next) {
  try {
    const name = sanitizeString(req.body.name, 100);
    const email = sanitizeString(req.body.email, 150).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const requestedRole = sanitizeString(req.body.role, 20).toLowerCase();
    const department = sanitizeString(req.body.department, 80) || 'Computer Science';
    const phone = sanitizeString(req.body.phone, 30);

    if (!name || !email || !email.includes('@')) {
      return fail(res, 'Please provide a valid full name and email address.', 400);
    }
    if (password.length < 6) {
      return fail(res, 'Password must be at least 6 characters long.', 400);
    }

    const role = requestedRole === 'staff' ? 'staff' : 'student';

    const existing = await store.users.findByEmail(email);
    if (existing) {
      return fail(res, 'An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.users.create({
      name,
      email,
      username: email.split('@')[0],
      department,
      phone,
      role,
      passwordHash,
    });

    const token = signAuthToken(user);
    setSessionCookie(req, res, token);
    const mailTpl = welcomeEmailTemplate({ name: user.name, role: user.role });
    sendMailSafe({ to: user.email, ...mailTpl }).catch(() => {});

    return ok(res, { user: sanitizeUser(user), token }, 'Account created successfully.', 201);
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const email = sanitizeString(req.body.email, 150).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return fail(res, 'Email and password are required.', 400);
    }

    const user = await store.users.findByEmail(email, true);
    if (!user || !user.passwordHash) {
      return fail(res, 'Invalid email or password.', 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return fail(res, 'Invalid email or password.', 401);
    }

    const token = signAuthToken(user);
    setSessionCookie(req, res, token);
    return ok(res, { user: sanitizeUser(user), token }, 'Signed in successfully.');
  } catch (err) {
    next(err);
  }
}

export async function getSession(req, res) {
  try {
    const authHeader = req.headers.authorization || '';
    const cookies = parseCookies(req);
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : cookies[SESSION_COOKIE_NAME];

    if (!token) {
      return ok(res, { user: null, token: null });
    }

    const decoded = verifyAuthToken(token);
    const user = await store.users.findById(decoded.sub);
    if (!user) {
      clearSessionCookie(req, res);
      return ok(res, { user: null, token: null });
    }

    return ok(res, { user: sanitizeUser(user), token });
  } catch {
    clearSessionCookie(req, res);
    return ok(res, { user: null, token: null });
  }
}

export async function logout(req, res) {
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const hasCustomHeader = Boolean(req.headers['x-requested-with']);

  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host && !hasCustomHeader) {
        return fail(res, 'Forbidden origin.', 403);
      }
    } catch {
      if (!hasCustomHeader) return fail(res, 'Invalid origin.', 403);
    }
  } else if (!hasCustomHeader) {
    return fail(res, 'Missing request verification header.', 403);
  }

  clearSessionCookie(req, res);
  return ok(res, {}, 'Logged out successfully.');
}

export async function getMe(req, res) {
  return ok(res, { user: req.user });
}

export async function updateProfile(req, res, next) {
  try {
    const updates = {};
    if (typeof req.body.name === 'string' && req.body.name.trim()) {
      updates.name = sanitizeString(req.body.name, 100);
    }
    if (typeof req.body.username === 'string') {
      updates.username = sanitizeString(req.body.username, 60);
    }
    if (typeof req.body.phone === 'string') {
      updates.phone = sanitizeString(req.body.phone, 30);
    }
    if (typeof req.body.department === 'string') {
      updates.department = sanitizeString(req.body.department, 80);
    }

    if (req.file) {
      if (req.file.mimetype === 'application/pdf') {
        return fail(res, 'Profile picture must be an image (JPG, PNG, or WEBP).', 400);
      }
      const uploaded = await uploadMediaBuffer(req.file, 'campusdesk/avatars');
      updates.avatar = { url: uploaded.url, publicId: uploaded.publicId };
    }

    const updated = await store.users.updateById(req.user._id, updates);
    return ok(res, { user: sanitizeUser(updated) }, 'Profile updated.');
  } catch (err) {
    next(err);
  }
}

export async function updatePassword(req, res, next) {
  try {
    const oldPassword = typeof req.body.oldPassword === 'string' ? req.body.oldPassword : '';
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';

    if (!oldPassword || newPassword.length < 6) {
      return fail(res, 'Current password and a new password (min 6 chars) are required.', 400);
    }

    const user = await store.users.findById(req.user._id, true);
    if (!user || !user.passwordHash) {
      return fail(res, 'User account not found.', 404);
    }

    const matches = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!matches) {
      return fail(res, 'Current password is incorrect.', 401);
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await store.users.updateById(req.user._id, { passwordHash });

    return ok(res, {}, 'Password updated successfully.');
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = sanitizeString(req.body.email, 150).toLowerCase();
    if (!email) {
      return fail(res, 'Please enter your email address.', 400);
    }

    const user = await store.users.findByEmail(email);
    if (user) {
      const { raw, hash } = createResetToken();
      await store.users.updateById(user._id, {
        resetTokenHash: hash,
        resetTokenExpires: new Date(Date.now() + 30 * 60 * 1000),
      });

      const appUrl = env.APP_URL || env.CLIENT_URL || 'http://localhost:3000';
      const resetLink = `${appUrl}/reset-password?token=${raw}`;
      await sendMailSafe({
        to: user.email,
        subject: 'CampusDesk Password Reset Request',
        text: `Reset your CampusDesk password using this link (expires in 30 minutes): ${resetLink}`,
        html: `<p>Hi ${user.name},</p><p>Use the link below to reset your CampusDesk password (expires in 30 minutes):</p><p><a href="${resetLink}">${resetLink}</a></p>`,
      });
    }

    return ok(
      res,
      {},
      'If an account matches that email, password reset instructions have been sent.'
    );
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const token = sanitizeString(req.body.token, 100);
    const newPassword = typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
    if (!token || newPassword.length < 6) {
      return fail(res, 'Valid reset token and new password (min 6 chars) are required.', 400);
    }

    const crypto = await import('crypto');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await store.users.findByResetTokenHash(tokenHash);
    if (!user) {
      return fail(res, 'Reset token is invalid or has expired.', 400);
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await store.users.updateById(user._id, {
      passwordHash,
      resetTokenHash: null,
      resetTokenExpires: null,
    });

    return ok(res, {}, 'Password has been reset. You can now sign in.');
  } catch (err) {
    next(err);
  }
}

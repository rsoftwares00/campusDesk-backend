import { verifyAuthToken } from '../utils/token.js';
import { fail } from '../utils/response.js';
import { store } from '../utils/dataStore.js';
import { sanitizeUser } from '../utils/sanitize.js';

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return fail(res, 'Authentication required. Please sign in.', 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return fail(res, 'Authentication token missing.', 401);
    }

    const decoded = verifyAuthToken(token);
    const user = await store.users.findById(decoded.sub);
    if (!user) {
      return fail(res, 'Account no longer exists or session expired.', 401);
    }

    req.user = sanitizeUser(user);
    next();
  } catch (err) {
    return fail(res, 'Invalid or expired authentication token.', 401);
  }
}

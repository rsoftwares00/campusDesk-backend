import { fail } from '../utils/response.js';

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return fail(res, 'Authentication required.', 401);
    }
    if (!allowedRoles.includes(req.user.role)) {
      return fail(res, 'You do not have permission to perform this action.', 403);
    }
    next();
  };
}

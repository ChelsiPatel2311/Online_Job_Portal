const jwt = require('jsonwebtoken');

/**
 * optionalAuthMiddleware
 *
 * Attaches `req.user` when a valid Bearer token is supplied, otherwise
 * continues the request as anonymous. Used by the AI chat endpoint so that
 * public visitors get general career guidance while signed-in users get
 * role-aware answers with their own portal data.
 *
 * An invalid/expired token is treated as anonymous (NOT 401) so the chat
 * widget can keep serving generic help instead of forcing a redirect.
 */
const optionalAuthMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.userId) {
      req.user = null;
      return next();
    }

    req.user = decoded; // { userId, role, ... }
    next();
  } catch {
    req.user = null;
    next();
  }
};

module.exports = optionalAuthMiddleware;

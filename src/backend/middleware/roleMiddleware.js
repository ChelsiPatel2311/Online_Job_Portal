const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      const userRole = req.user.role;

      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to access this resource',
        });
      }

      next();
    } catch (error) {
      return res.status(403).json({
        success: false,
        message: 'Authorization error',
      });
    }
  };
};

module.exports = roleMiddleware;

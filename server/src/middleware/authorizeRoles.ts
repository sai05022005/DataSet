import { NextFunction, Request, Response } from "express";

export function authorizeRoles(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {

    const currentRole = req.authenticatedUser?.role;

    if (!currentRole) {
      return res.status(401).json({
        code: "AUTHENTICATION_REQUIRED",
        message: "Authentication is required.",
      });
    }

    if (!allowedRoles.includes(currentRole)) {
      return res.status(403).json({
        code: "ACCESS_DENIED",
        message: "You do not have permission to perform this action.",
        details: {
          currentRole,
          allowedRoles,
        },
      });
    }

    return next();
  };
}

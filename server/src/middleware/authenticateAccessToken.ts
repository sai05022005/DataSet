import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { env } from "../config/env";

interface AccessTokenPayload extends JwtPayload {
  userId: number;
  role: string;
}

export function authenticateAccessToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      code: "AUTHENTICATION_REQUIRED",
      message: "A Bearer access token is required.",
    });
  }

  const accessToken = authorizationHeader.substring(7);

  try {
    const decodedToken = jwt.verify(
      accessToken,
      env.JWT_ACCESS_SECRET,
    ) as AccessTokenPayload;

    req.authenticatedUser = {
      userId: decodedToken.userId,
      role: decodedToken.role,
    };

    return next();
  } catch {
    return res.status(401).json({
      code: "INVALID_ACCESS_TOKEN",
      message: "The access token is invalid or expired.",
    });
  }
}

import jwt from "jsonwebtoken";
import { env } from "../config/env";

interface AccessTokenPayload {
  userId: number;
  role: string;
}

export function generateAccessToken(payload: {
  userId: number;
  role: string;
}): string {
  return jwt.sign(
    {
      userId: payload.userId,
      role: payload.role,
      tokenType: "access",
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: "15m",
    },
  );
}
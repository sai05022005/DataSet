import jwt from "jsonwebtoken";
import { env } from "../config/env";

export function generateRefreshToken(payload: { userId: number }): string {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: "1d",
  });
}
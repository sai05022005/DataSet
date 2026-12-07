import { AuthenticatedUser } from "./authenticatedUser";
import { Request } from "express";

declare global {
  namespace Express {
    interface Request {
      authenticatedUser?: AuthenticatedUser;
    }
  }
}

export {};

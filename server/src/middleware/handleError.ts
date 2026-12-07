import { Request, Response, NextFunction } from 'express';
import { ApplicationError } from "../errors/ApplicationError";

export function handleError(
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (error instanceof ApplicationError){
        return res.status(error.statusCode).json({
            code: error.errorCode,
            message: error.message,
            details: error.details ?? null
        });
    }
    console.error(error);
    return res.status(500).json({
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occured. "
    });
}
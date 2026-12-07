import { Response, Request } from 'express';

export function handleNotFound(
    req: Request, res: Response
){
    return res.status(404).json({
        code: "RESOURCE_NOT_FOUND",
        message: `Route ${req.originalUrl} not found.`
    });
}
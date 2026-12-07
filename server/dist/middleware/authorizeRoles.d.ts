import { NextFunction, Request, Response } from "express";
export declare function authorizeRoles(...allowedRoles: string[]): (req: Request, res: Response, next: NextFunction) => void | Response<any, Record<string, any>>;
//# sourceMappingURL=authorizeRoles.d.ts.map
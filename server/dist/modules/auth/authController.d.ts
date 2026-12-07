import { Request, Response } from "express";
export declare function registerController(req: Request, res: Response): Promise<void>;
export declare function loginController(req: Request, res: Response): Promise<void>;
export declare function getProfileController(req: Request, res: Response): Promise<void>;
export declare function refreshController(req: Request, res: Response): Promise<void>;
export declare function logoutController(req: Request, res: Response): Promise<void>;
export declare function getSupplierApplicationController(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function submitSupplierApplicationController(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function listSupplierApplicationsController(_req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
export declare function reviewSupplierApplicationController(req: Request, res: Response): Promise<Response<any, Record<string, any>>>;
//# sourceMappingURL=authController.d.ts.map
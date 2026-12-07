export declare class ApplicationError extends Error {
    statusCode: number;
    errorCode: string;
    details?: unknown;
    constructor(errorCode: string, message: string, statusCode: number, details?: unknown);
}
//# sourceMappingURL=ApplicationError.d.ts.map
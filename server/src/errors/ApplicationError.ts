export class ApplicationError extends Error {
    public statusCode: number;
    public errorCode: string;
    public details?: unknown;

    constructor(
        errorCode: string,
        message: string,
        statusCode:number,
        details?: unknown
    ){
        super(message);

        this.errorCode = errorCode;
        this.statusCode = statusCode;
        this.details = details;
    }
}
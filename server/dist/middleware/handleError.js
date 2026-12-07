"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleError = handleError;
const ApplicationError_1 = require("../errors/ApplicationError");
function handleError(error, req, res, next) {
    if (error instanceof ApplicationError_1.ApplicationError) {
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
//# sourceMappingURL=handleError.js.map
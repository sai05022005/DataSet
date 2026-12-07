"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleNotFound = handleNotFound;
function handleNotFound(req, res) {
    return res.status(404).json({
        code: "RESOURCE_NOT_FOUND",
        message: `Route ${req.originalUrl} not found.`
    });
}
//# sourceMappingURL=handleNotFound.js.map
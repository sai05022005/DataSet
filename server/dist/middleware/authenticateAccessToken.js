"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateAccessToken = authenticateAccessToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function authenticateAccessToken(req, res, next) {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            code: "AUTHENTICATION_REQUIRED",
            message: "A Bearer access token is required.",
        });
    }
    const accessToken = authorizationHeader.substring(7);
    try {
        const decodedToken = jsonwebtoken_1.default.verify(accessToken, env_1.env.JWT_ACCESS_SECRET);
        req.authenticatedUser = {
            userId: decodedToken.userId,
            role: decodedToken.role,
        };
        return next();
    }
    catch {
        return res.status(401).json({
            code: "INVALID_ACCESS_TOKEN",
            message: "The access token is invalid or expired.",
        });
    }
}
//# sourceMappingURL=authenticateAccessToken.js.map
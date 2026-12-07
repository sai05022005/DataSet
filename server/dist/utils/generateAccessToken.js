"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAccessToken = generateAccessToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
function generateAccessToken(payload) {
    return jsonwebtoken_1.default.sign({
        userId: payload.userId,
        role: payload.role,
        tokenType: "access",
    }, env_1.env.JWT_ACCESS_SECRET, {
        expiresIn: "15m",
    });
}
//# sourceMappingURL=generateAccessToken.js.map
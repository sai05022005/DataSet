"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerAccount = registerAccount;
exports.loginUser = loginUser;
exports.getUserProfile = getUserProfile;
exports.refreshAccessToken = refreshAccessToken;
exports.logout = logout;
const node_crypto_1 = require("node:crypto");
const database_1 = require("../../config/database");
const SupplierApplication_1 = require("../../models/SupplierApplication");
const User_1 = require("../../models/User");
const hashPassword_1 = require("../../utils/hashPassword");
const userRole_1 = require("../../types/userRole");
const comparePassword_1 = require("../../utils/comparePassword");
const generateAccessToken_1 = require("../../utils/generateAccessToken");
const generateRefreshToken_1 = require("../../utils/generateRefreshToken");
const RefreshToken_1 = require("../../models/RefreshToken");
const ApplicationError_1 = require("../../errors/ApplicationError");
const env_1 = require("../../config/env");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
async function registerAccount(name, email, password, registration) {
    if (registration.role === userRole_1.UserRole.ADMIN) {
        const code = env_1.env.ADMIN_REGISTRATION_CODE;
        if (!code || code.length < 32) {
            throw new ApplicationError_1.ApplicationError("ADMIN_SETUP_UNAVAILABLE", "Contact the Stockroom operator to set up an admin account.", 403);
        }
        const hash = (value) => (0, node_crypto_1.createHash)("sha256").update(value).digest();
        if (!(0, node_crypto_1.timingSafeEqual)(hash(code), hash(registration.setupCode))) {
            throw new ApplicationError_1.ApplicationError("INVALID_SETUP_CODE", "The admin setup code is invalid.", 403);
        }
    }
    const passwordHash = await (0, hashPassword_1.hashPassword)(password);
    return database_1.sequelize.transaction(async (transaction) => {
        if (registration.role === userRole_1.UserRole.ADMIN && await User_1.User.count({ where: { role: userRole_1.UserRole.ADMIN }, transaction })) {
            throw new ApplicationError_1.ApplicationError("ADMIN_ALREADY_CONFIGURED", "An admin account already exists. Contact the Stockroom operator for access.", 409);
        }
        if (await User_1.User.findOne({ where: { email }, transaction })) {
            throw new ApplicationError_1.ApplicationError("EMAIL_ALREADY_EXISTS", "Email already exists.", 409);
        }
        const user = await User_1.User.create({
            name,
            email,
            passwordHash,
            role: registration.role === userRole_1.UserRole.ADMIN ? userRole_1.UserRole.ADMIN : userRole_1.UserRole.CUSTOMER,
        }, { transaction });
        if (registration.role === userRole_1.UserRole.SUPPLIER) {
            await SupplierApplication_1.SupplierApplication.create({ applicantId: user.id, ...registration.details }, { transaction });
        }
        return user;
    });
}
async function loginUser(email, password) {
    const user = await User_1.User.findOne({ where: { email } });
    if (!user) {
        throw new ApplicationError_1.ApplicationError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }
    const isPasswordCorrect = await (0, comparePassword_1.comparePassword)(password, user.passwordHash);
    if (!isPasswordCorrect) {
        throw new ApplicationError_1.ApplicationError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
    }
    const accessToken = (0, generateAccessToken_1.generateAccessToken)({ userId: user.id, role: user.role });
    const refreshToken = (0, generateRefreshToken_1.generateRefreshToken)({ userId: user.id });
    await RefreshToken_1.RefreshToken.create({
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    return {
        accessToken,
        refreshToken,
        user,
    };
}
async function getUserProfile(userId) {
    const user = await User_1.User.findByPk(userId);
    if (!user) {
        throw new Error("User not found");
    }
    return user;
}
async function refreshAccessToken(refreshToken) {
    const storedToken = await RefreshToken_1.RefreshToken.findOne({
        where: {
            token: refreshToken,
            isRevoked: false,
        },
    });
    if (!storedToken) {
        throw new ApplicationError_1.ApplicationError("INVALID_REFRESH_TOKEN", "Refresh token is invalid.", 401);
    }
    const payload = jsonwebtoken_1.default.verify(refreshToken, env_1.env.JWT_REFRESH_SECRET);
    const user = await User_1.User.findByPk(payload.userId);
    if (!user) {
        throw new ApplicationError_1.ApplicationError("USER_NOT_FOUND", "User does not exist.", 404);
    }
    const accessToken = (0, generateAccessToken_1.generateAccessToken)({
        userId: user.id,
        role: user.role,
    });
    return accessToken;
}
async function logout(refreshToken) {
    const token = await RefreshToken_1.RefreshToken.findOne({
        where: {
            token: refreshToken,
        },
    });
    if (!token) {
        return;
    }
    token.isRevoked = true;
    await token.save();
}
//# sourceMappingURL=authService.js.map
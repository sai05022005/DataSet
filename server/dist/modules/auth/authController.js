"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerController = registerController;
exports.loginController = loginController;
exports.getProfileController = getProfileController;
exports.refreshController = refreshController;
exports.logoutController = logoutController;
exports.getSupplierApplicationController = getSupplierApplicationController;
exports.submitSupplierApplicationController = submitSupplierApplicationController;
exports.listSupplierApplicationsController = listSupplierApplicationsController;
exports.reviewSupplierApplicationController = reviewSupplierApplicationController;
const authService_1 = require("./authService");
const authService_2 = require("./authService");
const authService_3 = require("./authService");
const authService_4 = require("./authService");
const userRole_1 = require("../../types/userRole");
const supplierApplicationService_1 = require("./supplierApplicationService");
function supplierDetails(body) {
    const { businessName, phone, businessAddress, productsOffered } = body;
    return { businessName, phone, businessAddress, productsOffered };
}
async function registerController(req, res) {
    const { name, email, password, role, setupCode } = req.body;
    const registration = role === userRole_1.UserRole.ADMIN ? { role: userRole_1.UserRole.ADMIN, setupCode }
        : role === userRole_1.UserRole.SUPPLIER ? { role: userRole_1.UserRole.SUPPLIER, details: supplierDetails(req.body) }
            : { role: userRole_1.UserRole.CUSTOMER };
    const user = await (0, authService_1.registerAccount)(name, email, password, registration);
    res.status(201).json({
        id: user.id,
        name: user.name,
        email: user.email,
    });
}
async function loginController(req, res) {
    const { email, password } = req.body;
    const { accessToken, refreshToken, user } = await (0, authService_2.loginUser)(email, password);
    res.status(200).json({
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    });
}
async function getProfileController(req, res) {
    const authenticatedUser = req.authenticatedUser;
    const user = await (0, authService_1.getUserProfile)(authenticatedUser.userId);
    res.status(200).json({
        id: user.id,
        namee: user.name,
        email: user.email,
        role: user.role,
    });
}
async function refreshController(req, res) {
    const { refreshToken } = req.body;
    const accessToken = await (0, authService_3.refreshAccessToken)(refreshToken);
    res.status(200).json({
        accessToken,
    });
}
async function logoutController(req, res) {
    await (0, authService_4.logout)(req.body.refreshToken);
    res.status(200).json({
        message: "Logged out successfully.",
    });
}
async function getSupplierApplicationController(req, res) {
    const application = await (0, supplierApplicationService_1.getSupplierApplication)(req.authenticatedUser.userId);
    return res.json({ application });
}
async function submitSupplierApplicationController(req, res) {
    const application = await (0, supplierApplicationService_1.submitSupplierApplication)(req.authenticatedUser.userId, supplierDetails(req.body));
    return res.status(201).json({ application });
}
async function listSupplierApplicationsController(_req, res) {
    return res.json(await (0, supplierApplicationService_1.listSupplierApplications)());
}
async function reviewSupplierApplicationController(req, res) {
    const { status, reason } = req.body;
    const application = await (0, supplierApplicationService_1.reviewSupplierApplication)(Number(req.params.id), req.authenticatedUser.userId, status, status === "rejected" ? reason : null);
    return res.json({ application });
}
//# sourceMappingURL=authController.js.map
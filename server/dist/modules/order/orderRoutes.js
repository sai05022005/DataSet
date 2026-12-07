"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const orderController_1 = require("./orderController");
const authenticateAccessToken_1 = require("../../middleware/authenticateAccessToken");
const authorizeRoles_1 = require("../../middleware/authorizeRoles");
const asyncHandler_1 = require("../../utils/asyncHandler");
const router = (0, express_1.Router)();
router.post("/", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer"), (0, asyncHandler_1.asyncHandler)(orderController_1.createOrderController));
router.get("/", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer", "admin", "supplier"), (0, asyncHandler_1.asyncHandler)(orderController_1.getOrdersController));
router.get("/:id", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer", "admin"), (0, asyncHandler_1.asyncHandler)(orderController_1.getOrderByIdController));
router.patch("/:id/cancel", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer"), (0, asyncHandler_1.asyncHandler)(orderController_1.cancelOrderController));
router.patch("/:id/status", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("admin"), (0, asyncHandler_1.asyncHandler)(orderController_1.updateOrderStatusController));
exports.default = router;
//# sourceMappingURL=orderRoutes.js.map
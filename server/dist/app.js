"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
require("./models/associations");
const authRoutes_1 = __importDefault(require("./modules/auth/authRoutes"));
const authenticateAccessToken_1 = require("./middleware/authenticateAccessToken");
const authorizeRoles_1 = require("./middleware/authorizeRoles");
const handleError_1 = require("./middleware/handleError");
const handleNotFound_1 = require("./middleware/handleNotFound");
const categoryRoutes_1 = __importDefault(require("./modules/category/categoryRoutes"));
const productRoutes_1 = __importDefault(require("./modules/product/productRoutes"));
const cartRoutes_1 = __importDefault(require("./modules/cart/cartRoutes"));
const orderRoutes_1 = __importDefault(require("./modules/order/orderRoutes"));
const swagger_1 = require("./docs/swagger");
const swaggerUi = require("swagger-ui-express");
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.get("/api/health", (_, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running",
    });
});
app.get("/api/admin-only", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("admin"), (req, res) => {
    res.json({ message: "Admin access granted" });
});
app.use("/api/auth", authRoutes_1.default);
app.use("/api/categories", categoryRoutes_1.default);
app.use("/api/products", productRoutes_1.default);
app.use("/api/cart", cartRoutes_1.default);
app.use("/api/orders", orderRoutes_1.default);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swagger_1.swaggerDocument, swagger_1.swaggerUiOptions));
app.use(handleNotFound_1.handleNotFound);
app.use(handleError_1.handleError);
exports.default = app;
//# sourceMappingURL=app.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = __importDefault(require("../app"));
const database_1 = require("../config/database");
const User_1 = require("../models/User");
const Category_1 = require("../models/Category");
const Product_1 = require("../models/Product");
const Cart_1 = require("../models/Cart");
const CartItem_1 = require("../models/CartItem");
const hashPassword_1 = require("../utils/hashPassword");
const userRole_1 = require("../types/userRole");
describe("Orders API", () => {
    let customerId;
    let customerToken;
    let productId;
    let initialInventoryCount;
    const uniqueValue = Date.now();
    const customerEmail = `order-customer-${uniqueValue}@test.com`;
    const supplierEmail = `order-supplier-${uniqueValue}@test.com`;
    const password = "Password123!";
    beforeAll(async () => {
        await database_1.sequelize.authenticate();
        const passwordHash = await (0, hashPassword_1.hashPassword)(password);
        const customer = await User_1.User.create({
            name: "Order Test Customer",
            email: customerEmail,
            passwordHash,
            role: userRole_1.UserRole.CUSTOMER,
        });
        customerId = customer.id;
        const supplier = await User_1.User.create({
            name: "Order Test Supplier",
            email: supplierEmail,
            passwordHash,
            role: userRole_1.UserRole.SUPPLIER,
        });
        const category = await Category_1.Category.create({
            name: `Test Category ${uniqueValue}`,
            description: "Category created by order integration test",
        });
        initialInventoryCount = 10;
        const product = await Product_1.Product.create({
            name: "Order Test Product",
            sku: `ORDER-SKU-${uniqueValue}`,
            description: "Product created by order integration test",
            priceInPaise: 50000,
            inventoryCount: initialInventoryCount,
            unitType: "piece",
            unitsPerItem: 1,
            categoryId: category.id,
            supplierId: supplier.id,
        });
        productId = product.id;
        const cart = await Cart_1.Cart.create({
            customerId: customer.id,
        });
        await CartItem_1.CartItem.create({
            cartId: cart.id,
            productId: product.id,
            quantity: 2,
        });
        const loginResponse = await (0, supertest_1.default)(app_1.default).post("/api/auth/login").send({
            email: customerEmail,
            password,
        });
        if (loginResponse.status !== 200) {
            throw new Error(`Test login failed: ${loginResponse.status} ${JSON.stringify(loginResponse.body)}`);
        }
        customerToken = loginResponse.body.accessToken;
    });
    it("creates an order using server-side prices", async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .post("/api/orders")
            .set("Authorization", `Bearer ${customerToken}`)
            .send({
            totalAmount: 1,
        });
        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            customerId,
            status: "pending",
            totalAmount: 100000,
        });
        expect(response.body.orderNumber).toBeDefined();
        expect(response.body.items).toHaveLength(1);
        expect(response.body.items[0]).toMatchObject({
            productId,
            unitPrice: 50000,
            quantity: 2,
            lineTotal: 100000,
        });
    });
    it("decrements inventory after order creation", async () => {
        const product = await Product_1.Product.findByPk(productId);
        expect(product).not.toBeNull();
        expect(product.inventoryCount).toBe(initialInventoryCount - 2);
    });
    it("clears cart items after order creation", async () => {
        const cart = await Cart_1.Cart.findOne({
            where: {
                customerId,
            },
        });
        expect(cart).not.toBeNull();
        const remainingCartItems = await CartItem_1.CartItem.count({
            where: {
                cartId: cart.id,
            },
        });
        expect(remainingCartItems).toBe(0);
    });
    it("returns the customer's order history", async () => {
        const response = await (0, supertest_1.default)(app_1.default)
            .get("/api/orders")
            .set("Authorization", `Bearer ${customerToken}`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
        expect(response.body[0].customerId).toBe(customerId);
    });
});
//# sourceMappingURL=order.test.js.map
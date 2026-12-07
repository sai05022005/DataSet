"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const User_1 = require("./User");
const Category_1 = require("./Category");
const Product_1 = require("./Product");
const Cart_1 = require("./Cart");
const CartItem_1 = require("./CartItem");
const Order_1 = require("./Order");
const OrderItem_1 = require("./OrderItem");
const RefreshToken_1 = require("./RefreshToken");
const SupplierApplication_1 = require("./SupplierApplication");
SupplierApplication_1.SupplierApplication.belongsTo(User_1.User, { as: "applicant", foreignKey: "applicantId", onDelete: "RESTRICT" });
SupplierApplication_1.SupplierApplication.belongsTo(User_1.User, { as: "reviewer", foreignKey: "reviewedBy", onDelete: "SET NULL" });
Category_1.Category.hasMany(Product_1.Product, {
    foreignKey: "categoryId",
    as: "products",
});
Product_1.Product.belongsTo(Category_1.Category, {
    foreignKey: "categoryId",
    as: "category",
});
User_1.User.hasMany(Product_1.Product, {
    foreignKey: "supplierId",
    as: "products",
});
Product_1.Product.belongsTo(User_1.User, {
    foreignKey: "supplierId",
    as: "supplier",
});
User_1.User.hasOne(Cart_1.Cart, {
    foreignKey: "customerId",
    as: "cart",
});
Cart_1.Cart.belongsTo(User_1.User, {
    foreignKey: "customerId",
    as: "customer",
});
Cart_1.Cart.hasMany(CartItem_1.CartItem, {
    foreignKey: "cartId",
    as: "items",
});
CartItem_1.CartItem.belongsTo(Cart_1.Cart, {
    foreignKey: "cartId",
    as: "cart",
});
Product_1.Product.hasMany(CartItem_1.CartItem, {
    foreignKey: "productId",
    as: "cartItems",
});
CartItem_1.CartItem.belongsTo(Product_1.Product, {
    foreignKey: "productId",
    as: "product",
});
Order_1.Order.hasMany(OrderItem_1.OrderItem, {
    foreignKey: "orderId",
    as: "items",
});
Order_1.Order.belongsTo(User_1.User, {
    foreignKey: "customerId",
    as: "customer",
    onDelete: "RESTRICT",
});
OrderItem_1.OrderItem.belongsTo(Order_1.Order, {
    foreignKey: "orderId",
    as: "order",
});
Product_1.Product.hasMany(OrderItem_1.OrderItem, {
    foreignKey: "productId",
    as: "orderItems",
});
OrderItem_1.OrderItem.belongsTo(Product_1.Product, {
    foreignKey: "productId",
    as: "product",
});
User_1.User.hasMany(RefreshToken_1.RefreshToken, {
    foreignKey: "userId",
    as: "refreshTokens",
});
RefreshToken_1.RefreshToken.belongsTo(User_1.User, {
    foreignKey: "userId",
    as: "user",
});
//# sourceMappingURL=associations.js.map
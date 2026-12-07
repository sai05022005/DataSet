import { User } from "./User";
import { Category } from "./Category";
import { Product } from "./Product";
import { Cart } from "./Cart";
import { CartItem } from "./CartItem";
import { Order } from "./Order";
import { OrderItem } from "./OrderItem";
import { RefreshToken } from "./RefreshToken";
import { SupplierApplication } from "./SupplierApplication";

SupplierApplication.belongsTo(User, { as: "applicant", foreignKey: "applicantId", onDelete: "RESTRICT" });
SupplierApplication.belongsTo(User, { as: "reviewer", foreignKey: "reviewedBy", onDelete: "SET NULL" });

Category.hasMany(Product, {
  foreignKey: "categoryId",
  as: "products",
});

Product.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
});

User.hasMany(Product, {
  foreignKey: "supplierId",
  as: "products",
});

Product.belongsTo(User, {
  foreignKey: "supplierId",
  as: "supplier",
});

User.hasOne(Cart, {
  foreignKey: "customerId",
  as: "cart",
});

Cart.belongsTo(User, {
  foreignKey: "customerId",
  as: "customer",
});

Cart.hasMany(CartItem, {
  foreignKey: "cartId",
  as: "items",
});

CartItem.belongsTo(Cart, {
  foreignKey: "cartId",
  as: "cart",
});

Product.hasMany(CartItem, {
  foreignKey: "productId",
  as: "cartItems",
});

CartItem.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

Order.hasMany(OrderItem, {
  foreignKey: "orderId",
  as: "items",
});

Order.belongsTo(User, {
  foreignKey: "customerId",
  as: "customer",
  onDelete: "RESTRICT",
});

OrderItem.belongsTo(Order, {
  foreignKey: "orderId",
  as: "order",
});

Product.hasMany(OrderItem, {
  foreignKey: "productId",
  as: "orderItems",
});

OrderItem.belongsTo(Product, {
  foreignKey: "productId",
  as: "product",
});

User.hasMany(RefreshToken, {
  foreignKey: "userId",
  as: "refreshTokens",
});

RefreshToken.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

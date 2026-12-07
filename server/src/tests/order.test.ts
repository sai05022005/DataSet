import request from "supertest";

import app from "../app";
import { sequelize } from "../config/database";

import { User } from "../models/User";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { Cart } from "../models/Cart";
import { CartItem } from "../models/CartItem";
import { Order } from "../models/Order";
import { OrderItem } from "../models/OrderItem";

import { hashPassword } from "../utils/hashPassword";
import { UserRole } from "../types/userRole";

describe("Orders API", () => {
  let customerId: number;
  let customerToken: string;
  let productId: number;
  let initialInventoryCount: number;

  const uniqueValue = Date.now();

  const customerEmail = `order-customer-${uniqueValue}@test.com`;

  const supplierEmail = `order-supplier-${uniqueValue}@test.com`;

  const password = "Password123!";

  beforeAll(async () => {
    await sequelize.authenticate();

    const passwordHash = await hashPassword(password);

    const customer = await User.create({
      name: "Order Test Customer",
      email: customerEmail,
      passwordHash,
      role: UserRole.CUSTOMER,
    });

    customerId = customer.id;

    const supplier = await User.create({
      name: "Order Test Supplier",
      email: supplierEmail,
      passwordHash,
      role: UserRole.SUPPLIER,
    });

    const category = await Category.create({
      name: `Test Category ${uniqueValue}`,
      description: "Category created by order integration test",
    });

    initialInventoryCount = 10;

    const product = await Product.create({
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

    const cart = await Cart.create({
      customerId: customer.id,
    });

    await CartItem.create({
      cartId: cart.id,
      productId: product.id,
      quantity: 2,
    });

    const loginResponse = await request(app).post("/api/auth/login").send({
      email: customerEmail,
      password,
    });

    if (loginResponse.status !== 200) {
      throw new Error(
        `Test login failed: ${loginResponse.status} ${JSON.stringify(
          loginResponse.body,
        )}`,
      );
    }

    customerToken = loginResponse.body.accessToken;
  });

  it("creates an order using server-side prices", async () => {
    const response = await request(app)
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
    const product = await Product.findByPk(productId);

    expect(product).not.toBeNull();

    expect(product!.inventoryCount).toBe(initialInventoryCount - 2);
  });

  it("clears cart items after order creation", async () => {
    const cart = await Cart.findOne({
      where: {
        customerId,
      },
    });

    expect(cart).not.toBeNull();

    const remainingCartItems = await CartItem.count({
      where: {
        cartId: cart!.id,
      },
    });

    expect(remainingCartItems).toBe(0);
  });

  it("returns the customer's order history", async () => {
    const response = await request(app)
      .get("/api/orders")
      .set("Authorization", `Bearer ${customerToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);

    expect(response.body.length).toBeGreaterThan(0);

    expect(response.body[0].customerId).toBe(customerId);
  });
});

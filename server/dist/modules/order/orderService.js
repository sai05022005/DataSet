"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrderFromCart = createOrderFromCart;
exports.getCustomerOrders = getCustomerOrders;
exports.getOrderById = getOrderById;
exports.cancelPendingOrder = cancelPendingOrder;
exports.updateOrderStatus = updateOrderStatus;
exports.getAllOrders = getAllOrders;
exports.getSupplierOrderItems = getSupplierOrderItems;
const crypto_1 = require("crypto");
const sequelize_1 = require("sequelize");
const database_1 = require("../../config/database");
const ApplicationError_1 = require("../../errors/ApplicationError");
const Cart_1 = require("../../models/Cart");
const CartItem_1 = require("../../models/CartItem");
const Order_1 = require("../../models/Order");
const OrderItem_1 = require("../../models/OrderItem");
const Product_1 = require("../../models/Product");
const User_1 = require("../../models/User");
const orderStatus_1 = require("../../types/orderStatus");
/**
 * Generates a readable, reasonably unique order number.
 *
 * Example:
 * ORD-1764951200000-A1B2C3
 */
function generateOrderNumber() {
    const timestamp = Date.now();
    const randomPart = (0, crypto_1.randomBytes)(3).toString("hex").toUpperCase();
    return `ORD-${timestamp}-${randomPart}`;
}
/**
 * Reads the included cart items from a Sequelize model.
 *
 * We use cart.get("items") because TypeScript may not know that
 * the "items" association was added to the Cart model.
 */
function getIncludedCartItems(cart) {
    const items = cart.get("items");
    if (!Array.isArray(items)) {
        return [];
    }
    return items;
}
/**
 * Reads the included order items from a Sequelize model.
 */
function getIncludedOrderItems(order) {
    const items = order.get("items");
    if (!Array.isArray(items)) {
        return [];
    }
    return items;
}
/**
 * Loads the customer's cart with its items and current product data.
 *
 * Product price and inventory are always loaded from the database.
 * The client is never trusted to submit price or total values.
 */
async function findCustomerCartForOrder(customerId, transaction) {
    const cart = await Cart_1.Cart.findOne({
        where: {
            customerId,
        },
        include: [
            {
                model: CartItem_1.CartItem,
                as: "items",
                required: false,
                include: [
                    {
                        model: Product_1.Product,
                        as: "product",
                        required: true,
                    },
                ],
            },
        ],
        transaction,
        // The lock helps prevent concurrent order operations from
        // modifying the same cart information during checkout.
        lock: transaction.LOCK.UPDATE,
    });
    if (!cart) {
        throw new ApplicationError_1.ApplicationError("CART_EMPTY", "Your cart does not contain any products.", 400);
    }
    const cartItems = getIncludedCartItems(cart);
    if (cartItems.length === 0) {
        throw new ApplicationError_1.ApplicationError("CART_EMPTY", "Your cart does not contain any products.", 400);
    }
    return cart;
}
/**
 * Validates one cart item and returns its current product.
 */
function validateCartItem(cartItem) {
    const product = cartItem.product;
    if (!product) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_NOT_FOUND", `Product ${cartItem.productId} could not be found.`, 404, {
            productId: cartItem.productId,
        });
    }
    if (!product.isActive) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_UNAVAILABLE", `${product.name} is no longer available.`, 409, {
            productId: product.id,
        });
    }
    if (!Number.isInteger(cartItem.quantity) ||
        cartItem.quantity < 1 ||
        cartItem.quantity > 100) {
        throw new ApplicationError_1.ApplicationError("INVALID_QUANTITY", "Order quantity must be between 1 and 100.", 400, {
            productId: product.id,
            quantity: cartItem.quantity,
        });
    }
    if (cartItem.quantity > product.inventoryCount) {
        throw new ApplicationError_1.ApplicationError("INSUFFICIENT_INVENTORY", `Only ${product.inventoryCount} units of ${product.name} are available.`, 409, {
            productId: product.id,
            requestedQuantity: cartItem.quantity,
            availableQuantity: product.inventoryCount,
        });
    }
    return product;
}
/**
 * Decrements inventory using a conditional database update.
 *
 * The update succeeds only when enough inventory still exists.
 * This protects against two customers ordering the final units
 * at approximately the same time.
 */
async function decrementProductInventory(productId, quantity, transaction) {
    const [updatedRowCount] = await Product_1.Product.update({
        inventoryCount: database_1.sequelize.literal(`inventoryCount - ${quantity}`),
    }, {
        where: {
            id: productId,
            inventoryCount: {
                [sequelize_1.Op.gte]: quantity,
            },
        },
        transaction,
    });
    if (updatedRowCount === 0) {
        const currentProduct = await Product_1.Product.findByPk(productId, {
            transaction,
        });
        throw new ApplicationError_1.ApplicationError("INSUFFICIENT_INVENTORY", currentProduct
            ? `Only ${currentProduct.inventoryCount} units of ${currentProduct.name} are available.`
            : "The requested product is no longer available.", 409, {
            productId,
            requestedQuantity: quantity,
            availableQuantity: currentProduct?.inventoryCount ?? 0,
        });
    }
}
/**
 * Creates an order from the authenticated customer's cart.
 *
 * All operations run in one transaction:
 * 1. Load cart and current products
 * 2. Validate products and quantities
 * 3. Calculate totals using database prices
 * 4. Create order
 * 5. Create order-item snapshots
 * 6. Decrement inventory
 * 7. Clear cart
 *
 * If any operation fails, the transaction rolls everything back.
 */
async function createOrderFromCart(customerId) {
    return database_1.sequelize.transaction(async (transaction) => {
        const cart = await findCustomerCartForOrder(customerId, transaction);
        const cartItems = getIncludedCartItems(cart);
        let totalAmount = 0;
        /*
         * Validate everything before creating the order.
         * This avoids creating part of an order and then discovering
         * that another cart item is invalid.
         */
        for (const cartItem of cartItems) {
            const product = validateCartItem(cartItem);
            const lineTotal = product.priceInPaise * cartItem.quantity;
            totalAmount += lineTotal;
        }
        const orderNumber = generateOrderNumber();
        const order = await Order_1.Order.create({
            orderNumber,
            customerId,
            status: orderStatus_1.OrderStatus.PENDING,
            totalAmount,
        }, {
            transaction,
        });
        for (const cartItem of cartItems) {
            /*
             * validateCartItem already confirmed the association,
             * so product is available here.
             */
            const product = validateCartItem(cartItem);
            const lineTotal = product.priceInPaise * cartItem.quantity;
            /*
             * Save a snapshot of important product information.
             *
             * If the product name or price changes later, this order
             * still shows what the customer bought at checkout time.
             */
            await OrderItem_1.OrderItem.create({
                orderId: order.id,
                productId: product.id,
                supplierId: product.supplierId,
                productName: product.name,
                sku: product.sku,
                unitPrice: product.priceInPaise,
                quantity: cartItem.quantity,
                lineTotal,
            }, {
                transaction,
            });
            await decrementProductInventory(product.id, cartItem.quantity, transaction);
        }
        /*
         * Clear cart only after the order and all order items
         * have been successfully created.
         */
        await CartItem_1.CartItem.destroy({
            where: {
                cartId: cart.id,
            },
            transaction,
        });
        /*
         * Reload the created order with its order items so the API
         * returns a useful checkout response.
         */
        const createdOrder = await Order_1.Order.findByPk(order.id, {
            include: [
                {
                    model: OrderItem_1.OrderItem,
                    as: "items",
                },
            ],
            transaction,
        });
        if (!createdOrder) {
            throw new ApplicationError_1.ApplicationError("ORDER_CREATION_FAILED", "The order could not be loaded after creation.", 500);
        }
        return createdOrder;
    });
}
/**
 * Returns all orders belonging to one customer.
 */
async function getCustomerOrders(customerId) {
    return Order_1.Order.findAll({
        where: {
            customerId,
        },
        include: [
            {
                model: OrderItem_1.OrderItem,
                as: "items",
            },
        ],
        order: [["createdAt", "DESC"]],
    });
}
/**
 * Returns an order by ID while enforcing access rules.
 *
 * Customer:
 * Can only view their own order.
 *
 * Admin:
 * Can view any order.
 *
 * Supplier:
 * Supplier-specific order filtering should use a separate endpoint.
 */
async function getOrderById(orderId, currentUser) {
    const order = await Order_1.Order.findByPk(orderId, {
        include: [
            {
                model: OrderItem_1.OrderItem,
                as: "items",
            },
            {
                model: User_1.User,
                as: "customer",
                attributes: ["id", "name", "email"],
            },
        ],
    });
    if (!order) {
        throw new ApplicationError_1.ApplicationError("ORDER_NOT_FOUND", "Order not found.", 404);
    }
    if (currentUser.role === "customer" &&
        order.customerId !== currentUser.userId) {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "You cannot view another customer's order.", 403);
    }
    if (currentUser.role === "supplier") {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "Suppliers must use the supplier orders endpoint.", 403);
    }
    return order;
}
/**
 * Cancels a pending order belonging to the customer.
 *
 * Since inventory was reduced when the order was created,
 * cancellation restores the inventory inside the same transaction.
 */
async function cancelPendingOrder(orderId, customerId) {
    return database_1.sequelize.transaction(async (transaction) => {
        const order = await Order_1.Order.findOne({
            where: {
                id: orderId,
                customerId,
            },
            include: [
                {
                    model: OrderItem_1.OrderItem,
                    as: "items",
                },
            ],
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!order) {
            throw new ApplicationError_1.ApplicationError("ORDER_NOT_FOUND", "Order not found.", 404);
        }
        if (order.status !== orderStatus_1.OrderStatus.PENDING) {
            throw new ApplicationError_1.ApplicationError("ORDER_CANNOT_BE_CANCELLED", "Only pending orders can be cancelled.", 409, {
                currentStatus: order.status,
            });
        }
        const orderItems = getIncludedOrderItems(order);
        /*
         * Restore inventory because checkout already reduced it.
         */
        for (const orderItem of orderItems) {
            await Product_1.Product.increment({
                inventoryCount: orderItem.quantity,
            }, {
                where: {
                    id: orderItem.productId,
                },
                transaction,
            });
        }
        order.status = orderStatus_1.OrderStatus.CANCELLED;
        await order.save({
            transaction,
        });
        return order;
    });
}
/**
 * Defines valid administrative order status transitions.
 *
 * Valid flow:
 * pending -> paid
 * pending -> cancelled
 * paid -> fulfilled
 *
 * Fulfilled and cancelled orders are final.
 */
const allowedStatusTransitions = {
    [orderStatus_1.OrderStatus.PENDING]: [orderStatus_1.OrderStatus.PAID, orderStatus_1.OrderStatus.CANCELLED],
    [orderStatus_1.OrderStatus.PAID]: [orderStatus_1.OrderStatus.FULFILLED],
    [orderStatus_1.OrderStatus.FULFILLED]: [],
    [orderStatus_1.OrderStatus.CANCELLED]: [],
};
/**
 * Updates an order's status.
 *
 * This should be exposed only through an admin-protected route.
 */
async function updateOrderStatus(orderId, newStatus) {
    return database_1.sequelize.transaction(async (transaction) => {
        const order = await Order_1.Order.findByPk(orderId, {
            include: [
                {
                    model: OrderItem_1.OrderItem,
                    as: "items",
                },
            ],
            transaction,
            lock: transaction.LOCK.UPDATE,
        });
        if (!order) {
            throw new ApplicationError_1.ApplicationError("ORDER_NOT_FOUND", "Order not found.", 404);
        }
        const currentStatus = order.status;
        const allowedNextStatuses = allowedStatusTransitions[currentStatus] ?? [];
        if (!allowedNextStatuses.includes(newStatus)) {
            throw new ApplicationError_1.ApplicationError("INVALID_ORDER_STATUS_TRANSITION", `Order status cannot change from ${currentStatus} to ${newStatus}.`, 409, {
                currentStatus,
                requestedStatus: newStatus,
                allowedStatuses: allowedNextStatuses,
            });
        }
        /*
         * If an admin cancels a pending order, restore inventory.
         */
        if (currentStatus === orderStatus_1.OrderStatus.PENDING &&
            newStatus === orderStatus_1.OrderStatus.CANCELLED) {
            const orderItems = getIncludedOrderItems(order);
            for (const orderItem of orderItems) {
                await Product_1.Product.increment({
                    inventoryCount: orderItem.quantity,
                }, {
                    where: {
                        id: orderItem.productId,
                    },
                    transaction,
                });
            }
        }
        order.status = newStatus;
        await order.save({
            transaction,
        });
        return order;
    });
}
/**
 * Returns all orders for the admin.
 */
async function getAllOrders() {
    return Order_1.Order.findAll({
        include: [
            {
                model: OrderItem_1.OrderItem,
                as: "items",
            },
            {
                model: User_1.User,
                as: "customer",
                attributes: ["id", "name", "email"],
            },
        ],
        order: [["createdAt", "DESC"]],
    });
}
/**
 * Returns order items containing products owned by one supplier.
 *
 * This prevents a supplier from seeing unrelated order items.
 */
async function getSupplierOrderItems(supplierId) {
    return OrderItem_1.OrderItem.findAll({
        where: {
            supplierId,
        },
        include: [
            {
                model: Order_1.Order,
                as: "order",
                attributes: ["id", "orderNumber", "status", "createdAt"],
            },
        ],
        order: [["createdAt", "DESC"]],
    });
}
//# sourceMappingURL=orderService.js.map
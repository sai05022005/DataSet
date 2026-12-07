"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrderController = createOrderController;
exports.getOrdersController = getOrdersController;
exports.getOrderByIdController = getOrderByIdController;
exports.cancelOrderController = cancelOrderController;
exports.updateOrderStatusController = updateOrderStatusController;
const orderService_1 = require("./orderService");
async function createOrderController(req, res) {
    const customerId = req.authenticatedUser.userId;
    const order = await (0, orderService_1.createOrderFromCart)(customerId);
    return res.status(201).json(order);
}
async function getOrdersController(req, res) {
    const authenticatedUser = req.authenticatedUser;
    if (authenticatedUser.role === "customer") {
        const orders = await (0, orderService_1.getCustomerOrders)(authenticatedUser.userId);
        return res.status(200).json(orders);
    }
    if (authenticatedUser.role === "admin") {
        const orders = await (0, orderService_1.getAllOrders)();
        return res.status(200).json(orders);
    }
    if (authenticatedUser.role === "supplier") {
        const orderItems = await (0, orderService_1.getSupplierOrderItems)(authenticatedUser.userId);
        return res.status(200).json(orderItems);
    }
    return res.status(403).json({
        code: "ACCESS_DENIED",
        message: "You are not authorized to view orders.",
    });
}
async function getOrderByIdController(req, res) {
    const orderId = Number(req.params.id);
    const order = await (0, orderService_1.getOrderById)(orderId, req.authenticatedUser);
    return res.status(200).json(order);
}
async function cancelOrderController(req, res) {
    const orderId = Number(req.params.id);
    const customerId = req.authenticatedUser.userId;
    const order = await (0, orderService_1.cancelPendingOrder)(orderId, customerId);
    return res.status(200).json({
        message: "Order cancelled successfully.",
        order,
    });
}
async function updateOrderStatusController(req, res) {
    const orderId = Number(req.params.id);
    const { status } = req.body;
    const updatedOrder = await (0, orderService_1.updateOrderStatus)(orderId, status);
    return res.status(200).json({
        message: "Order status updated successfully.",
        order: updatedOrder,
    });
}
//# sourceMappingURL=orderController.js.map
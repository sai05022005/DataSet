import { Request, Response } from "express";
import {createOrderFromCart,getCustomerOrders,getOrderById,cancelPendingOrder,updateOrderStatus,getAllOrders,getSupplierOrderItems} from "./orderService";
import { OrderStatus } from "../../types/orderStatus";

export async function createOrderController(req: Request, res: Response) {
  const customerId = req.authenticatedUser!.userId;
  const order = await createOrderFromCart(customerId);
  return res.status(201).json(order);
}

export async function getOrdersController(req: Request, res: Response) {
  const authenticatedUser = req.authenticatedUser!;
  if (authenticatedUser.role === "customer") {
    const orders = await getCustomerOrders(authenticatedUser.userId);
    return res.status(200).json(orders);
  }

  if (authenticatedUser.role === "admin") {
    const orders = await getAllOrders();
    return res.status(200).json(orders);
  }

  if (authenticatedUser.role === "supplier") {
    const orderItems = await getSupplierOrderItems(authenticatedUser.userId);
    return res.status(200).json(orderItems);
  }
  return res.status(403).json({
    code: "ACCESS_DENIED",
    message: "You are not authorized to view orders.",
  });
}

export async function getOrderByIdController(req: Request, res: Response) {
  const orderId = Number(req.params.id);
  const order = await getOrderById(orderId, req.authenticatedUser!);
  return res.status(200).json(order);
}

export async function cancelOrderController(req: Request, res: Response) {
  const orderId = Number(req.params.id);
  const customerId = req.authenticatedUser!.userId;
  const order = await cancelPendingOrder(orderId, customerId);
  return res.status(200).json({
    message: "Order cancelled successfully.",
    order,
  });
}

export async function updateOrderStatusController(req: Request, res: Response) {
  const orderId = Number(req.params.id);
  const { status } = req.body;
  const updatedOrder = await updateOrderStatus(orderId, status as OrderStatus);
  return res.status(200).json({
    message: "Order status updated successfully.",
    order: updatedOrder,
  });
}

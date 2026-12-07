import { Order } from "../../models/Order";
import { OrderItem } from "../../models/OrderItem";
import { OrderStatus } from "../../types/orderStatus";
interface AuthenticatedUserData {
    userId: number;
    role: string;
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
export declare function createOrderFromCart(customerId: number): Promise<Order>;
/**
 * Returns all orders belonging to one customer.
 */
export declare function getCustomerOrders(customerId: number): Promise<Order[]>;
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
export declare function getOrderById(orderId: number, currentUser: AuthenticatedUserData): Promise<Order>;
/**
 * Cancels a pending order belonging to the customer.
 *
 * Since inventory was reduced when the order was created,
 * cancellation restores the inventory inside the same transaction.
 */
export declare function cancelPendingOrder(orderId: number, customerId: number): Promise<Order>;
/**
 * Updates an order's status.
 *
 * This should be exposed only through an admin-protected route.
 */
export declare function updateOrderStatus(orderId: number, newStatus: OrderStatus): Promise<Order>;
/**
 * Returns all orders for the admin.
 */
export declare function getAllOrders(): Promise<Order[]>;
/**
 * Returns order items containing products owned by one supplier.
 *
 * This prevents a supplier from seeing unrelated order items.
 */
export declare function getSupplierOrderItems(supplierId: number): Promise<OrderItem[]>;
export {};
//# sourceMappingURL=orderService.d.ts.map
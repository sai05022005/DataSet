import { Router } from "express";
import {createOrderController,getOrdersController,getOrderByIdController,cancelOrderController,updateOrderStatusController} from "./orderController";
import { authenticateAccessToken } from "../../middleware/authenticateAccessToken";
import { authorizeRoles } from "../../middleware/authorizeRoles";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.post(
  "/",
  authenticateAccessToken,
  authorizeRoles("customer"),
  asyncHandler(createOrderController),
);

router.get(
  "/",
  authenticateAccessToken,
  authorizeRoles("customer", "admin", "supplier"),
  asyncHandler(getOrdersController),
);

router.get(
  "/:id",
  authenticateAccessToken,
  authorizeRoles("customer", "admin"),
  asyncHandler(getOrderByIdController),
);

router.patch(
  "/:id/cancel",
  authenticateAccessToken,
  authorizeRoles("customer"),
  asyncHandler(cancelOrderController),
);

router.patch(
  "/:id/status",
  authenticateAccessToken,
  authorizeRoles("admin"),
  asyncHandler(updateOrderStatusController),
);

export default router;

import { Router } from "express";
import { authenticateAccessToken } from "../../middleware/authenticateAccessToken";
import { asyncHandler } from "../../utils/asyncHandler";
import { authorizeRoles } from "../../middleware/authorizeRoles";
import { addToCartController } from "./cartController";
import { getCartController,updateCartItemController,removeCartItemController } from "./cartController";

const router = Router()


router.post("/items",authenticateAccessToken,authorizeRoles("customer"),asyncHandler(addToCartController),);
router.get("/",authenticateAccessToken,authorizeRoles("customer"),asyncHandler(getCartController));
router.patch("/items/:id",authenticateAccessToken,authorizeRoles("customer"),asyncHandler(updateCartItemController));
router.delete("/items/:id",authenticateAccessToken,authorizeRoles("customer"),asyncHandler(removeCartItemController));



export default router;
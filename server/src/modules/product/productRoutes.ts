import { Router } from "express";
import { createProductController,getProductsController } from "./productController";
import { createProductValidation } from "./productValidation";
import { authenticateAccessToken } from "../../middleware/authenticateAccessToken";
import { authorizeRoles } from "../../middleware/authorizeRoles";
import { validateRequest } from "../../middleware/validateRequest";
import { asyncHandler } from "../../utils/asyncHandler";
import { getProductByIdController } from "./productController";
import { updateProductController,updateInventoryController,deleteProductController } from "./productController";

const router = Router();

router.post(
  "/",
  authenticateAccessToken,
  authorizeRoles("admin", "supplier"),
  createProductValidation,
  validateRequest,
  asyncHandler(createProductController),
);


router.get("/", asyncHandler(getProductsController));
router.get("/:id", asyncHandler(getProductByIdController));
router.patch("/:id",authenticateAccessToken,authorizeRoles("admin", "supplier"),asyncHandler(updateProductController));
router.patch("/:id/inventory",authenticateAccessToken,authorizeRoles("admin", "supplier"),asyncHandler(updateInventoryController));
router.delete("/:id",authenticateAccessToken,authorizeRoles("admin", "supplier"),asyncHandler(deleteProductController));


export default router;

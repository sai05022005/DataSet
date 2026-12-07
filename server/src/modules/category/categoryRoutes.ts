import { Router } from "express";
import { createCategoryController, listCategoriesController } from "./categoryController";
import { authenticateAccessToken } from "../../middleware/authenticateAccessToken";
import { authorizeRoles } from "../../middleware/authorizeRoles";
import { validateRequest } from "../../middleware/validateRequest";
import { createCategoryValidation } from "./categoryValidation";
import { asyncHandler } from "../../utils/asyncHandler";

const router = Router();

router.get(
  "/",
  authenticateAccessToken,
  authorizeRoles("admin", "supplier"),
  asyncHandler(listCategoriesController),
);

router.post(
  "/",
  authenticateAccessToken,
  authorizeRoles("admin"),
  createCategoryValidation,
  validateRequest,
  asyncHandler(createCategoryController),
);

export default router;

import { Router } from "express";
import { body, param } from "express-validator";
import { registerController,loginController,getProfileController } from "./authController";
import { registerValidation, loginValidation, supplierDetailsValidation } from "./authValidation";
import { validateRequest } from "../../middleware/validateRequest";
import { authenticateAccessToken } from "../../middleware/authenticateAccessToken";
import { asyncHandler } from "../../utils/asyncHandler";
import { refreshController } from "./authController";
import { logoutController } from "./authController";
import {
  getSupplierApplicationController, listSupplierApplicationsController,
  reviewSupplierApplicationController, submitSupplierApplicationController,
} from "./authController";
import { authorizeRoles } from "../../middleware/authorizeRoles";

const router = Router()

router.post("/register",registerValidation,validateRequest,asyncHandler(registerController));
router.post("/login",loginValidation,validateRequest,asyncHandler(loginController));
router.get("/profile",authenticateAccessToken,asyncHandler(getProfileController));
router.post("/refresh", asyncHandler(refreshController));
router.post("/logout", asyncHandler(logoutController));
router.get(
  "/supplier-application",
  authenticateAccessToken,
  authorizeRoles("customer", "supplier"),
  asyncHandler(getSupplierApplicationController),
);
router.post(
  "/supplier-application",
  authenticateAccessToken,
  authorizeRoles("customer"),
  supplierDetailsValidation(),
  validateRequest,
  asyncHandler(submitSupplierApplicationController),
);
router.get(
  "/supplier-applications",
  authenticateAccessToken,
  authorizeRoles("admin"),
  asyncHandler(listSupplierApplicationsController),
);
router.patch(
  "/supplier-applications/:id",
  authenticateAccessToken,
  authorizeRoles("admin"),
  param("id").isInt({ min: 1 }),
  body("status").isString().bail().isIn(["approved", "rejected"]),
  body("reason").if(body("status").equals("rejected")).isString().bail().trim().isLength({ min: 1, max: 500 }),
  validateRequest,
  asyncHandler(reviewSupplierApplicationController),
);

export default router;

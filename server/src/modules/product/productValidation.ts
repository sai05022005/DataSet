import {body} from "express-validator";

export const createProductValidation = [
  body("name").trim().notEmpty(),
  body("sku").trim().notEmpty(),
  body("description").trim().notEmpty(),
  body("priceInPaise").isInt({ min: 0 }),
  body("inventoryCount").isInt({ min: 0 }),
  body("unitsPerItem").isInt({ min: 1 }),
  body("unitType").trim().notEmpty(),
  body("categoryId").isInt(),
];
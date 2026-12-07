import { body } from "express-validator";
import { UserRole } from "../../types/userRole";

export function supplierDetailsValidation(registration = false) {
  return ([
    ["businessName", 120], ["phone", 30], ["businessAddress", 500], ["productsOffered", 1500],
  ] as const).map(([field, max]) => {
    const chain = body(field);
    if (registration) chain.if(body("role").equals(UserRole.SUPPLIER));
    return chain.isString().bail().trim().isLength({ min: 1, max });
  });
}

export const registerValidation = [
    body("name").trim().notEmpty(),
    body("email").trim().isEmail(),
    body("password").trim().isLength({min: 6}),
    body("role").optional().isString().bail().isIn(Object.values(UserRole)),
    body("setupCode").if(body("role").equals(UserRole.ADMIN)).isString().bail().isLength({ min: 1, max: 256 }),
    ...supplierDetailsValidation(true),
];

export const loginValidation = [
    body("email").trim().isEmail(),
    body("password").trim().notEmpty()
];

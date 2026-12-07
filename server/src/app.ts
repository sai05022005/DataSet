import express from "express";
import "./models/associations";
import authRoutes from "./modules/auth/authRoutes";
import { authenticateAccessToken } from "./middleware/authenticateAccessToken";
import { authorizeRoles } from "./middleware/authorizeRoles";
import { handleError } from "./middleware/handleError";
import { handleNotFound } from "./middleware/handleNotFound";
import categoryRoutes from "./modules/category/categoryRoutes";
import productRoutes from "./modules/product/productRoutes";
import cartRoutes from "./modules/cart/cartRoutes";
import orderRoutes from "./modules/order/orderRoutes";
import { swaggerDocument, swaggerUiOptions } from "./docs/swagger";

const swaggerUi: {
  serve: express.RequestHandler[];
  setup(document: unknown, options: typeof swaggerUiOptions): express.RequestHandler;
} = require("swagger-ui-express");

const app = express();

app.use(express.json());

app.get("/api/health", (_, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
  });
});

app.get(
  "/api/admin-only",
  authenticateAccessToken,
  authorizeRoles("admin"),
  (req, res) => {
    res.json({ message: "Admin access granted" });
  },
);



app.use("/api/auth", authRoutes);
app.use("/api/categories",categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument, swaggerUiOptions));
app.use(handleNotFound);
app.use(handleError)

export default app;

import { Request, Response } from "express";
import { ApplicationError } from "../../errors/ApplicationError";
import { createProduct,deleteProduct } from "./productService";
import { getProducts } from "./productService";
import { getProductById } from "./productService";
import { updateProduct, updateInventory } from "./productService";

export async function createProductController(req: Request, res: Response) {
  const authenticatedUser = req.authenticatedUser;
  if (!authenticatedUser) {
    throw new ApplicationError(
      "AUTHENTICATION_REQUIRED",
      "Authentication is required to create a product.",
      401,
    );}
  const product = await createProduct({
    ...req.body,
    supplierId: authenticatedUser.userId,
  });
  return res.status(201).json(product);
}


export async function getProductsController(req: Request, res: Response) {
  const products = await getProducts();
  return res.status(200).json(products);
}

export async function getProductByIdController(req: Request, res: Response) {
  const productId = Number(req.params.id);
  const product = await getProductById(productId);
  return res.status(200).json(product);
}

export async function updateProductController(req: Request, res: Response) {
  const product = await updateProduct(
    Number(req.params.id),
    req.body,
    req.authenticatedUser!,
);
  return res.status(200).json(product);
}


export async function updateInventoryController(req: Request, res: Response) {
  const product = await updateInventory(
    Number(req.params.id),
    Number(req.body.inventoryCount),
    req.authenticatedUser!,
  );
  return res.status(200).json(product);
}


export async function deleteProductController(req: Request, res: Response) {
  await deleteProduct(Number(req.params.id), req.authenticatedUser!);
  return res.status(204).send();
}
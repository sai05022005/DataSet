import { Request, Response } from "express";
import { addToCart } from "./cartService";
import { getCart } from "./cartService";
import { updateCartItem,removeCartItem } from "./cartService";

export async function addToCartController(req: Request, res: Response) {
  const customerId = req.authenticatedUser!.userId;
  const { productId, quantity } = req.body;
  const cartItem = await addToCart(customerId, productId, quantity);
  return res.status(201).json(cartItem);
}

export async function getCartController(req: Request, res: Response) {
  const customerId = req.authenticatedUser!.userId;
  const cart = await getCart(customerId);
  return res.status(200).json(cart);
}

export async function updateCartItemController(req: Request, res: Response) {
  const customerId = req.authenticatedUser!.userId;
  const cartItem = await updateCartItem(
    Number(req.params.id),
    Number(req.body.quantity),
    customerId,
  );
  return res.status(200).json(cartItem);
}

export async function removeCartItemController(req: Request, res: Response) {
  const customerId = req.authenticatedUser!.userId;
  await removeCartItem(Number(req.params.id), customerId);
  return res.status(204).send();
}
import { Cart } from "../../models/Cart";
import { CartItem } from "../../models/CartItem";
import { Product } from "../../models/Product";
import { ApplicationError } from "../../errors/ApplicationError";

export async function addToCart(
  customerId: number,
  productId: number,
  quantity: number,
) {
  if (quantity < 1 || quantity > 100) {
    throw new ApplicationError(
      "INVALID_QUANTITY",
      "Quantity must be between 1 and 100.",
      400,
    );
  }
  const product = await Product.findByPk(productId);
  if (!product) {
    throw new ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
  }
  if (!product.isActive) {
    throw new ApplicationError(
      "PRODUCT_INACTIVE",
      "Product is not available.",
      400,
    );
  }
  if (quantity > product.inventoryCount) {
    throw new ApplicationError(
      "INSUFFICIENT_INVENTORY",
      `Only ${product.inventoryCount} items available.`,
      409,
    );
  }
  let cart = await Cart.findOne({
    where: {
      customerId,
    },
  });
  if (!cart) {
    cart = await Cart.create({
      customerId,
    });
  }
  const existingItem = await CartItem.findOne({
    where: {
      cartId: cart.id,
      productId,
    },
  });

  if (existingItem) {
    const updatedQuantity = existingItem.quantity + quantity;

    if (updatedQuantity > 100) {
      throw new ApplicationError(
        "INVALID_QUANTITY",
        "Maximum quantity per item is 100.",
        400,
      );
    }
    if (updatedQuantity > product.inventoryCount) {
      throw new ApplicationError(
        "INSUFFICIENT_INVENTORY",
        `Only ${product.inventoryCount} items available.`,
        409,
      );
    }

    existingItem.quantity = updatedQuantity;
    await existingItem.save();
    return existingItem;
  }

  const cartItem = await CartItem.create({
    cartId: cart.id,
    productId,
    quantity,
  });
  return cartItem;
}

//----------------------------------------------------------------------------------------------------------

export async function getCart(customerId: number) {
  const cart = await Cart.findOne({
    where: {
      customerId,
    },
    include: [
      {
        model: CartItem,
        as: "items",
        include: [
          {
            model: Product,
            as: "product",
          },
        ],
      },
    ],
  });
  if (!cart) {
    throw new ApplicationError("CART_NOT_FOUND", "Cart is empty.", 404);
  }
  return cart;
}

//-----------------------------------------------------------------------------------------------------------

export async function updateCartItem(
  cartItemId: number,
  quantity: number,
  customerId: number,
) {
  if (quantity < 1 || quantity > 100) {
    throw new ApplicationError(
      "INVALID_QUANTITY",
      "Quantity must be between 1 and 100.",
      400,
    );
  }
  const cartItem = await CartItem.findByPk(cartItemId, {
    include: [
      {
        model: Cart,
        as: "cart",
      },
      {
        model: Product,
        as: "product",
      },
    ],
  });
  if (!cartItem) {
    throw new ApplicationError(
      "CART_ITEM_NOT_FOUND",
      "Cart item not found.",
      404,
    );
  }
  const product = cartItem.product!;
  const cart = cartItem.cart!;
  if (cart.customerId !== customerId) {
    throw new ApplicationError(
      "ACCESS_DENIED",
      "You cannot modify another customer's cart.",
      403,
    );
  }
  if (quantity > product.inventoryCount) {
    throw new ApplicationError(
      "INSUFFICIENT_INVENTORY",
      `Only ${product.inventoryCount} items available.`,
      409,
    );
  }
  cartItem.quantity = quantity;
  await cartItem.save();
  return cartItem;
}

//-----------------------------------------------------------------------------------------------------------

export async function removeCartItem(cartItemId: number, customerId: number) {
  const cartItem = await CartItem.findByPk(cartItemId, {
    include: [
      {
        model: Cart,
        as: "cart",
      },
    ],
  });
  if (!cartItem) {
    throw new ApplicationError(
      "CART_ITEM_NOT_FOUND",
      "Cart item not found.",
      404,
    );
  }
  const cart = cartItem.cart!;
  if (cart.customerId !== customerId) {
    throw new ApplicationError(
      "ACCESS_DENIED",
      "You cannot delete another customer's cart item.",
      403,
    );
  }
  await cartItem.destroy();
}

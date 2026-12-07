import { Product } from "../../models/Product";
import { ApplicationError } from "../../errors/ApplicationError";
import { Category } from "../../models/Category";
import { User } from "../../models/User";

export async function createProduct(productData: {
  name: string;
  sku: string;
  description: string;
  priceInPaise: number;
  inventoryCount: number;
  unitsPerItem: number;
  unitType: string;
  categoryId: number;
  supplierId: number;
}) {
  const existingProduct = await Product.findOne({
    where: {
      sku: productData.sku,
    },
  });
  if (existingProduct) {
    throw new ApplicationError("SKU_EXISTS", "SKU already exists.", 409);
  }

  const category = await Category.findByPk(productData.categoryId);
  if (!category) {
    throw new ApplicationError(
      "CATEGORY_NOT_FOUND",
      "Category not found.",
      404,
    );
  }

  return Product.create(productData);
}

//-----------------------------------------------------------------------------------------

export async function getProducts() {
  return Product.findAll({
    where: {
      isActive: true,
    },
    include: [
      {
        model: Category,
        as: "category",
      },
      {
        model: User,
        as: "supplier",
        attributes: ["id", "name", "email"],
      },
    ],
  });
}

//-----------------------------------------------------------------------------------------------------

export async function getProductById(productId: number) {
  const product = await Product.findByPk(productId, {
    include: [
      {
        model: Category,
        as: "category",
      },
      {
        model: User,
        as: "supplier",
        attributes: ["id", "name", "email"],
      },
    ],
  });
  if (!product) {
    throw new ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
  }
  return product;
}

//------------------------------------------------------------------------------------------

export async function updateProduct(
  productId: number,
  updateData: any,
  currentUser: {
    userId: number;
    role: string;
  },
) {
  const product = await Product.findByPk(productId);
  if (!product) {
    throw new ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
  }
  if (
    currentUser.role === "supplier" &&
    product.supplierId !== currentUser.userId
  ) {
    throw new ApplicationError(
      "ACCESS_DENIED",
      "You cannot update another supplier's product.",
      403,
    );
  }
  if (updateData.categoryId) {
    const category = await Category.findByPk(updateData.categoryId);
    if (!category) {
      throw new ApplicationError(
        "CATEGORY_NOT_FOUND",
        "Category not found.",
        404,
      );
    }
  }
  await product.update(updateData, {
    fields: [
      "name", "sku", "description", "priceInPaise", "inventoryCount",
      "unitsPerItem", "unitType", "categoryId", "imageUrl", "isActive",
    ],
  });

  return product;
}

//-------------------------------------------------------------------------------------

export async function updateInventory(
  productId: number,
  inventoryCount: number,
  currentUser: {
    userId: number;
    role: string;
  },
) {
  const product = await Product.findByPk(productId);
  if (!product) {
    throw new ApplicationError("PRODUCT_NOT_FOUND",
                               "Product not found.",
                                404);
  }
  if (
    currentUser.role === "supplier" &&
    product.supplierId !== currentUser.userId
  ) {
    throw new ApplicationError(
      "ACCESS_DENIED",
      "You cannot update another supplier's inventory.",
      403,
    );
  }
  if (inventoryCount < 0) {
    throw new ApplicationError(
      "INVALID_INVENTORY",
      "Inventory count cannot be negative.",
      400,
    );
  }
  product.inventoryCount = inventoryCount;
  await product.save();
  return product;
}

//----------------------------------------------------------------------------------------------

export async function deleteProduct(
  productId: number,
  currentUser: {userId: number;role: string},
) {
  const product = await Product.findByPk(productId);
  if (!product) {
    throw new ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
  }
  if (
    currentUser.role === "supplier" &&
    product.supplierId !== currentUser.userId
  ) {
    throw new ApplicationError(
      "ACCESS_DENIED",
      "You cannot delete another supplier's product.",
      403,
    );
  }
  product.isActive = false;
  await product.save();
  return;
}

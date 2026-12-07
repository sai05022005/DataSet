import { Category } from "../../models/Category";
import { ApplicationError } from "../../errors/ApplicationError";

export function listCategories() {
  return Category.findAll({
    attributes: ["id", "name"],
    where: { isActive: true },
    order: [["name", "ASC"]],
  });
}

export async function createCategory(name: string,description: string) {
    const existingCategory = await Category.findOne({
        where: {name}
    });

    if (existingCategory){
        throw new ApplicationError(
            "CATEGORY_EXISTS",
            "Category already exists. ",
            409
        );
    }

    return Category.create({
        name,
        description
    });
}

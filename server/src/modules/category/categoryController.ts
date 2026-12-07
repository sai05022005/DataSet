import { Request,Response } from "express";
import { createCategory, listCategories } from "./categoryService";

export async function listCategoriesController(_req: Request, res: Response) {
  return res.status(200).json(await listCategories());
}

export async function createCategoryController(
    req: Request,
    res: Response
){
    const { name, description} = req.body;
    const category = await createCategory(name,description);

    return res.status(201).json(category);
}

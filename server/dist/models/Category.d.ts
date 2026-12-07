import { Model, CreationOptional, InferAttributes, InferCreationAttributes } from "sequelize";
export declare class Category extends Model<InferAttributes<Category>, InferCreationAttributes<Category>> {
    id: CreationOptional<number>;
    name: string;
    description: string;
    isActive: CreationOptional<boolean>;
}
//# sourceMappingURL=Category.d.ts.map
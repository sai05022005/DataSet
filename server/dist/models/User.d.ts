import { InferAttributes, InferCreationAttributes, Model, CreationOptional } from "sequelize";
export declare class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
    id: CreationOptional<number>;
    name: string;
    email: string;
    passwordHash: string;
    role: string;
    isActive: CreationOptional<boolean>;
}
//# sourceMappingURL=User.d.ts.map
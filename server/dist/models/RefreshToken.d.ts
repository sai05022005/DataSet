import { Model, InferAttributes, InferCreationAttributes, CreationOptional } from "sequelize";
export declare class RefreshToken extends Model<InferAttributes<RefreshToken>, InferCreationAttributes<RefreshToken>> {
    id: CreationOptional<number>;
    userId: number;
    token: string;
    expiresAt: Date;
    isRevoked: CreationOptional<boolean>;
}
//# sourceMappingURL=RefreshToken.d.ts.map
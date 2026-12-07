import { CreationOptional, InferAttributes, InferCreationAttributes, Model } from "sequelize";
export interface SupplierDetails {
    businessName: string;
    phone: string;
    businessAddress: string;
    productsOffered: string;
}
export type ApplicationDecision = "approved" | "rejected";
export declare class SupplierApplication extends Model<InferAttributes<SupplierApplication>, InferCreationAttributes<SupplierApplication>> implements SupplierDetails {
    id: CreationOptional<number>;
    applicantId: number;
    businessName: string;
    phone: string;
    businessAddress: string;
    productsOffered: string;
    status: CreationOptional<"pending" | ApplicationDecision>;
    reason: CreationOptional<string | null>;
    reviewedBy: CreationOptional<number | null>;
    createdAt: CreationOptional<Date>;
    updatedAt: CreationOptional<Date>;
}
//# sourceMappingURL=SupplierApplication.d.ts.map
import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from "sequelize";
import { sequelize } from "../config/database";

export interface SupplierDetails {
  businessName: string;
  phone: string;
  businessAddress: string;
  productsOffered: string;
}

export type ApplicationDecision = "approved" | "rejected";

export class SupplierApplication extends Model<
  InferAttributes<SupplierApplication>,
  InferCreationAttributes<SupplierApplication>
> implements SupplierDetails {
  declare id: CreationOptional<number>;
  declare applicantId: number;
  declare businessName: string;
  declare phone: string;
  declare businessAddress: string;
  declare productsOffered: string;
  declare status: CreationOptional<"pending" | ApplicationDecision>;
  declare reason: CreationOptional<string | null>;
  declare reviewedBy: CreationOptional<number | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

SupplierApplication.init({
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  applicantId: { type: DataTypes.INTEGER, allowNull: false },
  businessName: { type: DataTypes.STRING(120), allowNull: false },
  phone: { type: DataTypes.STRING(30), allowNull: false },
  businessAddress: { type: DataTypes.TEXT, allowNull: false },
  productsOffered: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.ENUM("pending", "approved", "rejected"), allowNull: false, defaultValue: "pending" },
  reason: DataTypes.TEXT,
  reviewedBy: DataTypes.INTEGER,
  createdAt: DataTypes.DATE,
  updatedAt: DataTypes.DATE,
}, {
  sequelize,
  tableName: "supplier_applications",
  indexes: [{ fields: ["applicantId"] }, { fields: ["status"] }],
});

import {Model,DataTypes,CreationOptional,InferAttributes,InferCreationAttributes} from "sequelize";
import { sequelize } from "../config/database";

export class Product extends Model<
  InferAttributes<Product>,
  InferCreationAttributes<Product>
> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare sku: string;
  declare description: string;
  declare priceInPaise: number;
  declare inventoryCount: number;
  declare unitType: string;
  declare unitsPerItem: number;
  declare imageUrl: CreationOptional<string | null>;
  declare categoryId: number;
  declare supplierId: number;
  declare isActive: CreationOptional<boolean>;
}

Product.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    priceInPaise: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    inventoryCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    unitType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    unitsPerItem: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    imageUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    supplierId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    sequelize,
    tableName: "products",
  },
);

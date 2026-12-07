import { sequelize } from "../config/database";
import "../models/associations";

beforeAll(async () => {
  await sequelize.sync();
});

afterAll(async () => {
  await sequelize.close();
});

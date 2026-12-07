import request from "supertest";
import app from "../app";

describe("Products", () => {
  it("should get products", async () => {
    const response = await request(app).get("/api/products");

    expect(response.status).toBe(200);
  });
});

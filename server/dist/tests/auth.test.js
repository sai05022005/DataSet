"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = __importDefault(require("../app"));
describe("Authentication API", () => {
    const uniqueEmail = `customer-${Date.now()}@test.com`;
    const password = "Password123!";
    it("registers a customer", async () => {
        const response = await (0, supertest_1.default)(app_1.default).post("/api/auth/register").send({
            name: "Test Customer",
            email: uniqueEmail,
            password,
        });
        expect(response.status).toBe(201);
        expect(response.body.email).toBe(uniqueEmail);
    });
    it("logs in with valid credentials", async () => {
        const response = await (0, supertest_1.default)(app_1.default).post("/api/auth/login").send({
            email: uniqueEmail,
            password,
        });
        expect(response.status).toBe(200);
        expect(response.body.accessToken).toBeDefined();
        expect(response.body.refreshToken).toBeDefined();
        expect(response.body.user.role).toBe("customer");
    });
    it("rejects an incorrect password", async () => {
        const response = await (0, supertest_1.default)(app_1.default).post("/api/auth/login").send({
            email: uniqueEmail,
            password: "WrongPassword123!",
        });
        expect(response.status).toBe(401);
        expect(response.body.code).toBe("INVALID_CREDENTIALS");
    });
    it("requires the setup code for the first admin registration", async () => {
        const admin = { name: "Reviewer", email: "reviewer@test.com", password, role: "admin" };
        const setupCode = process.env.ADMIN_REGISTRATION_CODE;
        await (0, supertest_1.default)(app_1.default).post("/api/auth/register").send({ ...admin, setupCode: "invalid" }).expect(403);
        await (0, supertest_1.default)(app_1.default).post("/api/auth/register").send({ ...admin, setupCode }).expect(201);
        await (0, supertest_1.default)(app_1.default).post("/api/auth/register")
            .send({ ...admin, email: "second@test.com", setupCode }).expect(409);
    });
    it("supports rejecting and resubmitting a supplier application before approval", async () => {
        const api = (0, supertest_1.default)(app_1.default);
        const applicant = { name: "Test Supplier", email: "supplier-role@test.com", password, role: "supplier" };
        const details = {
            businessName: "Test Supply Co",
            phone: "555-0100",
            businessAddress: "100 Main Street",
            productsOffered: "Paper goods",
        };
        const reviewPath = "/api/auth/supplier-applications";
        await api.post("/api/auth/register").send(applicant).expect(400);
        await api.post("/api/auth/register").send({ ...applicant, ...details }).expect(201);
        async function login(email, role) {
            const { body } = await api.post("/api/auth/login").send({ email, password }).expect(200);
            expect(body.user.role).toBe(role);
            return "Bearer " + body.accessToken;
        }
        const customerAuth = await login(applicant.email, "customer");
        const adminAuth = await login("reviewer@test.com", "admin");
        await api.get(reviewPath).set("Authorization", customerAuth).expect(403);
        await api.get("/api/categories").set("Authorization", customerAuth).expect(403);
        const { body: applications } = await api.get(reviewPath).set("Authorization", adminAuth).expect(200);
        const first = applications[0];
        expect(first).toMatchObject({ ...details, status: "pending", applicant: { email: applicant.email } });
        await api.patch(reviewPath + "/" + first.id).set("Authorization", customerAuth)
            .send({ status: "approved" }).expect(403);
        await api.patch(reviewPath + "/" + first.id).set("Authorization", adminAuth)
            .send({ status: "rejected" }).expect(400);
        await api.patch(reviewPath + "/" + first.id).set("Authorization", adminAuth)
            .send({ status: "rejected", reason: "Please clarify your product range." }).expect(200);
        await api.get("/api/auth/supplier-application").set("Authorization", customerAuth).expect(200)
            .expect(({ body }) => expect(body.application).toMatchObject({ status: "rejected", reason: "Please clarify your product range." }));
        await login(applicant.email, "customer");
        const { body: resubmission } = await api.post("/api/auth/supplier-application")
            .set("Authorization", customerAuth).send({ ...details, productsOffered: "Notebooks and printer paper" }).expect(201);
        const updatedPath = reviewPath + "/" + resubmission.application.id;
        await api.patch(updatedPath).set("Authorization", adminAuth).send({ status: "approved" }).expect(200);
        await api.patch(updatedPath).set("Authorization", adminAuth).send({ status: "approved" }).expect(409);
        const supplierAuth = await login(applicant.email, "supplier");
        await api.get("/api/categories").set("Authorization", supplierAuth).expect(200, []);
    });
});
//# sourceMappingURL=auth.test.js.map
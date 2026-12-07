"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSupplierApplication = getSupplierApplication;
exports.listSupplierApplications = listSupplierApplications;
exports.submitSupplierApplication = submitSupplierApplication;
exports.reviewSupplierApplication = reviewSupplierApplication;
const database_1 = require("../../config/database");
const ApplicationError_1 = require("../../errors/ApplicationError");
const SupplierApplication_1 = require("../../models/SupplierApplication");
const User_1 = require("../../models/User");
const userRole_1 = require("../../types/userRole");
function getSupplierApplication(applicantId) {
    return SupplierApplication_1.SupplierApplication.findOne({ where: { applicantId }, order: [["id", "DESC"]] });
}
function listSupplierApplications() {
    return SupplierApplication_1.SupplierApplication.findAll({
        include: [{ association: "applicant", attributes: ["id", "name", "email"] }],
        order: [["id", "DESC"]],
    });
}
function submitSupplierApplication(applicantId, details) {
    return database_1.sequelize.transaction(async (transaction) => {
        const user = await User_1.User.findByPk(applicantId, { transaction });
        if (!user?.isActive || user.role !== userRole_1.UserRole.CUSTOMER) {
            throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "Only active customer accounts can apply.", 403);
        }
        const pending = await SupplierApplication_1.SupplierApplication.findOne({
            where: { applicantId, status: "pending" }, transaction,
        });
        if (pending) {
            throw new ApplicationError_1.ApplicationError("APPLICATION_PENDING", "You already have an application under review.", 409);
        }
        return SupplierApplication_1.SupplierApplication.create({ applicantId, ...details }, { transaction });
    });
}
function reviewSupplierApplication(id, reviewerId, status, reason) {
    return database_1.sequelize.transaction(async (transaction) => {
        const reviewer = await User_1.User.findByPk(reviewerId, { transaction });
        if (!reviewer?.isActive || reviewer.role !== userRole_1.UserRole.ADMIN) {
            throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "Administrator access is required.", 403);
        }
        const application = await SupplierApplication_1.SupplierApplication.findByPk(id, { transaction });
        if (!application) {
            throw new ApplicationError_1.ApplicationError("APPLICATION_NOT_FOUND", "Supplier application not found.", 404);
        }
        if (application.status !== "pending") {
            throw new ApplicationError_1.ApplicationError("APPLICATION_REVIEWED", "This application has already been reviewed.", 409);
        }
        if (status === "approved") {
            const [updated] = await User_1.User.update({ role: userRole_1.UserRole.SUPPLIER }, {
                where: { id: application.applicantId, role: userRole_1.UserRole.CUSTOMER, isActive: true },
                transaction,
            });
            if (!updated) {
                throw new ApplicationError_1.ApplicationError("APPLICANT_UNAVAILABLE", "The applicant no longer has an active customer account.", 409);
            }
        }
        return application.update({ status, reason, reviewedBy: reviewerId }, { transaction });
    });
}
//# sourceMappingURL=supplierApplicationService.js.map
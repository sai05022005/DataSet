import { sequelize } from "../../config/database";
import { ApplicationError } from "../../errors/ApplicationError";
import { ApplicationDecision, SupplierApplication, SupplierDetails } from "../../models/SupplierApplication";
import { User } from "../../models/User";
import { UserRole } from "../../types/userRole";

export function getSupplierApplication(applicantId: number) {
  return SupplierApplication.findOne({ where: { applicantId }, order: [["id", "DESC"]] });
}

export function listSupplierApplications() {
  return SupplierApplication.findAll({
    include: [{ association: "applicant", attributes: ["id", "name", "email"] }],
    order: [["id", "DESC"]],
  });
}

export function submitSupplierApplication(applicantId: number, details: SupplierDetails) {
  return sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(applicantId, { transaction });
    if (!user?.isActive || user.role !== UserRole.CUSTOMER) {
      throw new ApplicationError("ACCESS_DENIED", "Only active customer accounts can apply.", 403);
    }
    const pending = await SupplierApplication.findOne({
      where: { applicantId, status: "pending" }, transaction,
    });
    if (pending) {
      throw new ApplicationError("APPLICATION_PENDING", "You already have an application under review.", 409);
    }
    return SupplierApplication.create({ applicantId, ...details }, { transaction });
  });
}

export function reviewSupplierApplication(
  id: number,
  reviewerId: number,
  status: ApplicationDecision,
  reason: string | null,
) {
  return sequelize.transaction(async (transaction) => {
    const reviewer = await User.findByPk(reviewerId, { transaction });
    if (!reviewer?.isActive || reviewer.role !== UserRole.ADMIN) {
      throw new ApplicationError("ACCESS_DENIED", "Administrator access is required.", 403);
    }
    const application = await SupplierApplication.findByPk(id, { transaction });
    if (!application) {
      throw new ApplicationError("APPLICATION_NOT_FOUND", "Supplier application not found.", 404);
    }
    if (application.status !== "pending") {
      throw new ApplicationError("APPLICATION_REVIEWED", "This application has already been reviewed.", 409);
    }
    if (status === "approved") {
      const [updated] = await User.update({ role: UserRole.SUPPLIER }, {
        where: { id: application.applicantId, role: UserRole.CUSTOMER, isActive: true },
        transaction,
      });
      if (!updated) {
        throw new ApplicationError("APPLICANT_UNAVAILABLE", "The applicant no longer has an active customer account.", 409);
      }
    }
    return application.update({ status, reason, reviewedBy: reviewerId }, { transaction });
  });
}

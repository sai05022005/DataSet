import { sequelize } from "../../config/database";
import { ApplicationError } from "../../errors/ApplicationError";
import { User } from "../../models/User";
import { UserRole } from "../../types/userRole";

export function grantAccountRole(
  email: string,
  role: UserRole.ADMIN,
): Promise<{ id: number; email: string; role: UserRole.ADMIN }> {
  return sequelize.transaction(async (transaction) => {
    const user = await User.findOne({ where: { email, isActive: true }, transaction });
    if (!user) {
      throw new ApplicationError("ACCOUNT_NOT_FOUND", "No active account uses that email.", 404);
    }
    if (user.role !== UserRole.CUSTOMER && user.role !== role) {
      throw new ApplicationError("ROLE_CONFLICT", "That account already has a different staff role.", 409);
    }
    if (user.role !== role) {
      await user.update({ role }, { transaction });
    }
    return { id: user.id, email: user.email, role };
  });
}

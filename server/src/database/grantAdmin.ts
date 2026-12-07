import { sequelize } from "../config/database";
import { grantAccountRole } from "../modules/auth/grantAccountRole";
import { UserRole } from "../types/userRole";

async function grantAdmin() {
  try {
    const [email, ...extra] = process.argv.slice(2);
    if (!email || extra.length) {
      throw new Error("Usage: npm run grant-admin -- <registered-email>");
    }
    const account = await grantAccountRole(email.trim(), UserRole.ADMIN);
    console.log("Administrator access granted to " + account.email + ".");
  } finally {
    await sequelize.close();
  }
}

grantAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});

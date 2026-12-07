import { createHash, timingSafeEqual } from "node:crypto";
import { sequelize } from "../../config/database";
import { SupplierApplication, SupplierDetails } from "../../models/SupplierApplication";
import { User } from "../../models/User";
import { hashPassword } from "../../utils/hashPassword";
import { UserRole } from "../../types/userRole";
import { comparePassword } from "../../utils/comparePassword";
import { generateAccessToken } from "../../utils/generateAccessToken";
import { generateRefreshToken } from "../../utils/generateRefreshToken";
import { RefreshToken } from "../../models/RefreshToken";
import { ApplicationError } from "../../errors/ApplicationError";
import { env } from "../../config/env";
import jwt from 'jsonwebtoken';

type Registration =
  | { role: UserRole.CUSTOMER }
  | { role: UserRole.SUPPLIER; details: SupplierDetails }
  | { role: UserRole.ADMIN; setupCode: string };

export async function registerAccount(
  name: string,
  email: string,
  password: string,
  registration: Registration,
) {
  if (registration.role === UserRole.ADMIN) {
    const code = env.ADMIN_REGISTRATION_CODE;
    if (!code || code.length < 32) {
      throw new ApplicationError("ADMIN_SETUP_UNAVAILABLE", "Contact the Stockroom operator to set up an admin account.", 403);
    }
    const hash = (value: string) => createHash("sha256").update(value).digest();
    if (!timingSafeEqual(hash(code), hash(registration.setupCode))) {
      throw new ApplicationError("INVALID_SETUP_CODE", "The admin setup code is invalid.", 403);
    }
  }
  const passwordHash = await hashPassword(password);
  return sequelize.transaction(async (transaction) => {
    if (registration.role === UserRole.ADMIN && await User.count({ where: { role: UserRole.ADMIN }, transaction })) {
      throw new ApplicationError("ADMIN_ALREADY_CONFIGURED", "An admin account already exists. Contact the Stockroom operator for access.", 409);
    }
    if (await User.findOne({ where: { email }, transaction })) {
      throw new ApplicationError("EMAIL_ALREADY_EXISTS", "Email already exists.", 409);
    }
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: registration.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.CUSTOMER,
    }, { transaction });
    if (registration.role === UserRole.SUPPLIER) {
      await SupplierApplication.create({ applicantId: user.id, ...registration.details }, { transaction });
    }
    return user;
  });
}

export async function loginUser(email: string, password: string) {
  const user = await User.findOne({ where: { email } });

  if (!user) {
    throw new ApplicationError(
      "INVALID_CREDENTIALS",
      "Invalid email or password.",
      401,
    );
  }
  const isPasswordCorrect = await comparePassword(password, user.passwordHash);

  if (!isPasswordCorrect) {
    throw new ApplicationError(
      "INVALID_CREDENTIALS",
      "Invalid email or password.",
      401,
    );
  }
  const accessToken = generateAccessToken({ userId: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ userId: user.id });
  await RefreshToken.create({
    userId: user.id,
    token: refreshToken,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });
  return {
    accessToken,
    refreshToken,
    user,
  };
}

export async function getUserProfile(userId: number) {
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error("User not found");
  }
  return user;
}

export async function refreshAccessToken(refreshToken: string) {
  const storedToken = await RefreshToken.findOne({
    where: {
      token: refreshToken,
      isRevoked: false,
    },
  });

  if (!storedToken) {
    throw new ApplicationError(
      "INVALID_REFRESH_TOKEN",
      "Refresh token is invalid.",
      401,
    );
  }

  const payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
    userId: number;
  };
  const user = await User.findByPk(payload.userId);

  if (!user) {
    throw new ApplicationError("USER_NOT_FOUND", "User does not exist.", 404);
  }

  const accessToken = generateAccessToken({
    userId: user.id,
    role: user.role,
  });
  return accessToken;
}


export async function logout(refreshToken: string) {
  const token = await RefreshToken.findOne({
    where: {
      token: refreshToken,
    },
  });
  if (!token) {
    return;
  }
  token.isRevoked = true;
  await token.save();
}

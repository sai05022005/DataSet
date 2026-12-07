import { Request, Response } from "express";
import { registerAccount, getUserProfile } from "./authService";
import { loginUser } from "./authService";
import { refreshAccessToken } from "./authService";
import { logout } from "./authService";
import { UserRole } from "../../types/userRole";
import { getSupplierApplication, listSupplierApplications, reviewSupplierApplication, submitSupplierApplication } from "./supplierApplicationService";

function supplierDetails(body: Request["body"]) {
  const { businessName, phone, businessAddress, productsOffered } = body;
  return { businessName, phone, businessAddress, productsOffered };
}

export async function registerController(req: Request, res: Response) {
  const { name, email, password, role, setupCode } = req.body;
  const registration = role === UserRole.ADMIN ? { role: UserRole.ADMIN, setupCode } as const
    : role === UserRole.SUPPLIER ? { role: UserRole.SUPPLIER, details: supplierDetails(req.body) } as const
    : { role: UserRole.CUSTOMER } as const;
  const user = await registerAccount(name, email, password, registration);
  res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
  });
}

export async function loginController(req: Request, res: Response) {
  const { email, password } = req.body;
  const { accessToken,refreshToken,user } = await loginUser(email, password);
  res.status(200).json({
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}

export async function getProfileController(req: Request, res: Response) {
  const authenticatedUser = req.authenticatedUser;
  const user = await getUserProfile(authenticatedUser!.userId);
  res.status(200).json({
    id: user.id,
    namee: user.name,
    email: user.email,
    role: user.role,
  });
}

export async function refreshController(req: Request, res: Response) {
  const { refreshToken } = req.body;

  const accessToken = await refreshAccessToken(refreshToken);

  res.status(200).json({
    accessToken,
  });
}

export async function logoutController(req: Request, res: Response) {
  await logout(req.body.refreshToken);

  res.status(200).json({
    message: "Logged out successfully.",
  });
}

export async function getSupplierApplicationController(req: Request, res: Response) {
  const application = await getSupplierApplication(req.authenticatedUser!.userId);
  return res.json({ application });
}

export async function submitSupplierApplicationController(req: Request, res: Response) {
  const application = await submitSupplierApplication(req.authenticatedUser!.userId, supplierDetails(req.body));
  return res.status(201).json({ application });
}

export async function listSupplierApplicationsController(_req: Request, res: Response) {
  return res.json(await listSupplierApplications());
}

export async function reviewSupplierApplicationController(req: Request, res: Response) {
  const { status, reason } = req.body;
  const application = await reviewSupplierApplication(
    Number(req.params.id), req.authenticatedUser!.userId, status, status === "rejected" ? reason : null,
  );
  return res.json({ application });
}

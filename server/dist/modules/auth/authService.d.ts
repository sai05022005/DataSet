import { SupplierDetails } from "../../models/SupplierApplication";
import { User } from "../../models/User";
import { UserRole } from "../../types/userRole";
type Registration = {
    role: UserRole.CUSTOMER;
} | {
    role: UserRole.SUPPLIER;
    details: SupplierDetails;
} | {
    role: UserRole.ADMIN;
    setupCode: string;
};
export declare function registerAccount(name: string, email: string, password: string, registration: Registration): Promise<User>;
export declare function loginUser(email: string, password: string): Promise<{
    accessToken: string;
    refreshToken: string;
    user: User;
}>;
export declare function getUserProfile(userId: number): Promise<User>;
export declare function refreshAccessToken(refreshToken: string): Promise<string>;
export declare function logout(refreshToken: string): Promise<void>;
export {};
//# sourceMappingURL=authService.d.ts.map
import { ApplicationDecision, SupplierApplication, SupplierDetails } from "../../models/SupplierApplication";
export declare function getSupplierApplication(applicantId: number): Promise<SupplierApplication | null>;
export declare function listSupplierApplications(): Promise<SupplierApplication[]>;
export declare function submitSupplierApplication(applicantId: number, details: SupplierDetails): Promise<SupplierApplication>;
export declare function reviewSupplierApplication(id: number, reviewerId: number, status: ApplicationDecision, reason: string | null): Promise<SupplierApplication>;
//# sourceMappingURL=supplierApplicationService.d.ts.map
import { Product } from "../../models/Product";
export declare function createProduct(productData: {
    name: string;
    sku: string;
    description: string;
    priceInPaise: number;
    inventoryCount: number;
    unitsPerItem: number;
    unitType: string;
    categoryId: number;
    supplierId: number;
}): Promise<Product>;
export declare function getProducts(): Promise<Product[]>;
export declare function getProductById(productId: number): Promise<Product>;
export declare function updateProduct(productId: number, updateData: any, currentUser: {
    userId: number;
    role: string;
}): Promise<Product>;
export declare function updateInventory(productId: number, inventoryCount: number, currentUser: {
    userId: number;
    role: string;
}): Promise<Product>;
export declare function deleteProduct(productId: number, currentUser: {
    userId: number;
    role: string;
}): Promise<void>;
//# sourceMappingURL=productService.d.ts.map
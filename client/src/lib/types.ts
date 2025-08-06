export interface BulkInquiryItem {
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
}

export interface SearchFilters {
  category?: string;
  featured?: boolean;
  query?: string;
}

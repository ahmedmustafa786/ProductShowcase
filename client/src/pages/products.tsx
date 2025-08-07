import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Product, Category } from "@shared/schema";
import ProductCard from "@/components/product-card";
import BulkInquiryModal from "@/components/bulk-inquiry-modal";
import { BulkInquiryItem } from "@/lib/types";

export default function Products() {
  const searchParams = useSearch();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showBulkInquiry, setShowBulkInquiry] = useState(false);
  const [bulkInquiryItems, setBulkInquiryItems] = useState<BulkInquiryItem[]>([]);

  // Parse URL parameters
  const urlParams = new URLSearchParams(searchParams);
  const categoryParam = urlParams.get("category") || "";
  const searchParam = urlParams.get("search") || "";

  useEffect(() => {
    setSelectedCategory(categoryParam);
    setSearchQuery(searchParam);
  }, [categoryParam, searchParam]);

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { category: selectedCategory, search: searchQuery }],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateURL();
  };

  const updateURL = () => {
    const params = new URLSearchParams();
    if (selectedCategory) params.set("category", selectedCategory);
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    
    const newSearch = params.toString();
    setLocation(`/products${newSearch ? `?${newSearch}` : ""}`);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category === "all" ? "" : category);
    setTimeout(updateURL, 0);
  };

  const handleAddToBulkInquiry = (product: Product) => {
    const existingItem = bulkInquiryItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      setBulkInquiryItems(prev =>
        prev.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      const newItem: BulkInquiryItem = {
        productId: product.id,
        productName: product.name,
        productSku: product.sku,
        quantity: 1,
      };
      setBulkInquiryItems(prev => [...prev, newItem]);
    }
    
    setShowBulkInquiry(true);
  };

  if (isLoading) {
    return (
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="bg-gray-100 rounded-xl h-80"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 bg-gray-50" data-testid="products-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Product Catalog
          </h1>
          <p className="text-xl text-gray-600">
            Explore our comprehensive range of professional products
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <form onSubmit={handleSearch} className="md:col-span-2">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-product-search"
                />
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              </div>
            </form>
            
            <Select
              value={selectedCategory || "all"}
              onValueChange={handleCategoryChange}
            >
              <SelectTrigger data-testid="select-category-filter">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-gray-600">
              {products.length} product{products.length !== 1 ? "s" : ""} found
            </p>
            
            {bulkInquiryItems.length > 0 && (
              <Button
                onClick={() => setShowBulkInquiry(true)}
                className="bg-accent hover:bg-accent/90 text-white"
                data-testid="button-view-bulk-inquiry"
              >
                View Bulk Inquiry ({bulkInquiryItems.length})
              </Button>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found.</p>
            {searchQuery && (
              <p className="text-gray-400 mt-2">
                Try adjusting your search terms or filters.
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => {
              const category = categories.find(cat => cat.id === product.categoryId);
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={category?.name}
                  onAddToBulkInquiry={handleAddToBulkInquiry}
                />
              );
            })}
          </div>
        )}

        <BulkInquiryModal
          open={showBulkInquiry}
          onClose={() => setShowBulkInquiry(false)}
          initialProducts={bulkInquiryItems}
        />
      </div>
    </div>
  );
}

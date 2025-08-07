import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product, Category } from "@shared/schema";
import ProductCard from "./product-card";

export default function FeaturedProducts() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [showBulkInquiry, setShowBulkInquiry] = useState(false);

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", "featured"],
    queryFn: async () => {
      const response = await fetch("/api/products?featured=true");
      if (!response.ok) throw new Error("Failed to fetch featured products");
      return response.json();
    },
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const handleAddToBulkInquiry = (product: Product) => {
    console.log("Adding to bulk inquiry:", product);
    // TODO: Implement bulk inquiry logic
  };

  const filterButtons = [
    { id: "all", label: "All Products" },
    { id: "electronics", label: "Electronics" },
    { id: "industrial", label: "Industrial" },
    { id: "textiles", label: "Textiles" },
    { id: "medical", label: "Medical" },
  ];

  const filteredProducts = products.filter((product) => {
    if (selectedFilter === "all") return true;
    const category = categories.find(cat => cat.id === product.categoryId);
    return category?.slug === selectedFilter;
  });

  if (productsLoading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="h-8 bg-gray-200 rounded w-64 mx-auto mb-4 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-96 mx-auto animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="bg-gray-100 rounded-xl h-80 animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50" data-testid="featured-products">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Featured Products
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover our most popular and innovative products trusted by
            industry professionals worldwide
          </p>
        </div>

        {/* Product Filters */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {filterButtons.map((button) => (
            <Button
              key={button.id}
              variant={selectedFilter === button.id ? "default" : "outline"}
              onClick={() => setSelectedFilter(button.id)}
              className={
                selectedFilter === button.id
                  ? "bg-primary text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100"
              }
              data-testid={`button-filter-${button.id}`}
            >
              {button.label}
            </Button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map((product) => {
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

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No products found for the selected filter.</p>
          </div>
        )}

        {/* Load More Button */}
        <div className="text-center mt-12">
          <Button
            className="bg-primary hover:bg-primary/90 text-white px-8 py-3 font-semibold"
            data-testid="button-load-more"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Load More Products
          </Button>
        </div>
      </div>
    </section>
  );
}

import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { ArrowLeft, Heart, ShoppingCart, Phone, Share2 } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Product, Category } from "@shared/schema";
import BulkInquiryModal from "@/components/bulk-inquiry-modal";
import { BulkInquiryItem } from "@/lib/types";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showBulkInquiry, setShowBulkInquiry] = useState(false);
  const [bulkInquiryItems, setBulkInquiryItems] = useState<BulkInquiryItem[]>([]);

  const { data: product, isLoading: productLoading } = useQuery<Product>({
    queryKey: ["/api/products", params?.slug],
    enabled: !!params?.slug,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const handleAddToBulkInquiry = () => {
    if (!product) return;

    const newItem: BulkInquiryItem = {
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      quantity: 1,
    };
    setBulkInquiryItems([newItem]);
    setShowBulkInquiry(true);
  };

  if (productLoading) {
    return (
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-4">
                <div className="h-80 bg-gray-200 rounded-lg"></div>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-20 bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-8">
            The product you're looking for doesn't exist or may have been removed.
          </p>
          <Link href="/products">
            <Button className="bg-primary hover:bg-primary/90">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const category = categories.find(cat => cat.id === product.categoryId);
  const images = product.images?.length ? product.images : [
    "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600"
  ];

  const getCategoryColor = (name?: string) => {
    if (!name) return "bg-gray-100 text-gray-800";
    const colors = {
      electronics: "bg-blue-100 text-blue-800",
      medical: "bg-green-100 text-green-800",
      textiles: "bg-purple-100 text-purple-800",
      industrial: "bg-orange-100 text-orange-800",
      chemical: "bg-red-100 text-red-800",
      construction: "bg-gray-100 text-gray-800",
    };
    return colors[name.toLowerCase() as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="py-16 bg-gray-50" data-testid="product-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-8">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-primary">Products</Link>
          {category && (
            <>
              <span>/</span>
              <Link 
                href={`/products?category=${category.slug}`} 
                className="hover:text-primary"
              >
                {category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg p-4 shadow-lg">
              <img
                src={images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover rounded-lg"
                data-testid="img-product-main"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600";
                }}
              />
            </div>
            
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`aspect-square bg-white rounded p-2 border-2 transition-colors ${
                      currentImageIndex === index
                        ? "border-primary"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    data-testid={`button-image-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} view ${index + 1}`}
                      className="w-full h-full object-cover rounded"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <div>
              {category && (
                <Badge 
                  className={`mb-3 ${getCategoryColor(category.name)}`}
                  data-testid="badge-category"
                >
                  {category.name}
                </Badge>
              )}
              <h1 
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-2"
                data-testid="text-product-name"
              >
                {product.name}
              </h1>
              <p 
                className="text-gray-600 text-lg"
                data-testid="text-product-description"
              >
                {product.description}
              </p>
            </div>

            {/* SKU */}
            <div>
              <span 
                className="text-sm text-gray-500"
                data-testid="text-product-sku"
              >
                SKU: {product.sku}
              </span>
            </div>

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Specifications:</h3>
                <div className="bg-white rounded-lg p-4 shadow space-y-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between items-center py-1">
                      <span className="text-gray-600 font-medium">{key}:</span>
                      <span className="text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Action Buttons */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  onClick={handleAddToBulkInquiry}
                  className="bg-accent hover:bg-accent/90 text-white flex-1"
                  data-testid="button-add-bulk-inquiry"
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Bulk Inquiry
                </Button>
                <Link href="/contact">
                  <Button 
                    className="w-full bg-primary hover:bg-primary/90"
                    data-testid="button-request-quote"
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Request Quote
                  </Button>
                </Link>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center space-x-4">
                  <button 
                    className="flex items-center space-x-2 text-gray-500 hover:text-red-500 transition-colors"
                    data-testid="button-favorite"
                  >
                    <Heart className="h-5 w-5" />
                    <span>Add to Favorites</span>
                  </button>
                  <button 
                    className="flex items-center space-x-2 text-gray-500 hover:text-primary transition-colors"
                    data-testid="button-share"
                  >
                    <Share2 className="h-5 w-5" />
                    <span>Share</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back to Products */}
        <div className="mt-12 pt-8 border-t">
          <Link href="/products">
            <Button 
              variant="outline"
              data-testid="button-back-products"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        </div>

        <BulkInquiryModal
          open={showBulkInquiry}
          onClose={() => setShowBulkInquiry(false)}
          initialProducts={bulkInquiryItems}
        />
      </div>
    </div>
  );
}

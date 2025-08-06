import { Plus, Heart } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  categoryName?: string;
  onAddToBulkInquiry?: (product: Product) => void;
}

export default function ProductCard({ 
  product, 
  categoryName,
  onAddToBulkInquiry 
}: ProductCardProps) {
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

  const primaryImage = product.images?.[0] || "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300";

  return (
    <div 
      className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden group product-card"
      data-testid={`card-product-${product.slug}`}
    >
      <Link href={`/product/${product.slug}`}>
        <div className="h-48 bg-gray-100 overflow-hidden cursor-pointer">
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300";
            }}
          />
        </div>
      </Link>
      
      <div className="p-6">
        <div className="flex items-center justify-between mb-2">
          {categoryName && (
            <Badge className={getCategoryColor(categoryName)}>
              {categoryName}
            </Badge>
          )}
          <button 
            className="text-gray-400 hover:text-red-500 transition-colors"
            data-testid={`button-favorite-${product.id}`}
          >
            <Heart className="h-4 w-4" />
          </button>
        </div>
        
        <Link href={`/product/${product.slug}`}>
          <h3 
            className="text-lg font-semibold text-gray-900 mb-2 cursor-pointer hover:text-primary transition-colors line-clamp-2"
            data-testid={`text-product-name-${product.id}`}
          >
            {product.name}
          </h3>
        </Link>
        
        <p 
          className="text-gray-600 text-sm mb-4 line-clamp-2"
          data-testid={`text-product-description-${product.id}`}
        >
          {product.description}
        </p>
        
        <div className="flex items-center justify-between">
          <span 
            className="text-xs text-gray-500"
            data-testid={`text-product-sku-${product.id}`}
          >
            SKU: {product.sku}
          </span>
          <Button
            size="sm"
            variant="secondary"
            className="bg-accent hover:bg-accent/90 text-white"
            onClick={() => onAddToBulkInquiry?.(product)}
            data-testid={`button-inquire-${product.id}`}
          >
            <Plus className="mr-1 h-3 w-3" />
            Inquire
          </Button>
        </div>
      </div>
    </div>
  );
}

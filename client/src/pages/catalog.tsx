import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileText, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Product, Category } from "@shared/schema";

export default function Catalog() {
  const [currentPage, setCurrentPage] = useState(1);
  const [downloadingCatalog, setDownloadingCatalog] = useState<string | null>(null);

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const handleDownloadCatalog = async (catalogType: string = "complete") => {
    setDownloadingCatalog(catalogType);
    try {
      // Simulate PDF generation delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // TODO: Implement actual PDF generation
      console.log(`Downloading ${catalogType} catalog`);
      
      // In a real implementation, this would trigger PDF generation
      // const response = await fetch(`/api/catalog/download?category=${catalogType}`);
      // const blob = await response.blob();
      // const url = window.URL.createObjectURL(blob);
      // const a = document.createElement('a');
      // a.href = url;
      // a.download = `procatalog-${catalogType}.pdf`;
      // a.click();
    } catch (error) {
      console.error("Failed to download catalog:", error);
    } finally {
      setDownloadingCatalog(null);
    }
  };

  const getCategoryProducts = (categorySlug: string) => {
    const category = categories.find(cat => cat.slug === categorySlug);
    if (!category) return [];
    return products.filter(product => product.categoryId === category.id);
  };

  const catalogPages = [
    { id: 1, title: "Electronics", category: "electronics" },
    { id: 2, title: "Industrial", category: "industrial" },
    { id: 3, title: "Medical", category: "medical" },
    { id: 4, title: "Textiles", category: "textiles" },
  ];

  const maxPages = catalogPages.length;

  if (productsLoading) {
    return (
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="text-center">
              <div className="h-8 bg-gray-200 rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-96 mx-auto"></div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 h-96 bg-gray-200 rounded-xl"></div>
              <div className="space-y-4">
                <div className="h-48 bg-gray-200 rounded-xl"></div>
                <div className="h-32 bg-gray-200 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-16 bg-white" data-testid="catalog-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Digital Catalog
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Browse our comprehensive product catalog or download the complete PDF
            version for offline viewing
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Catalog Preview */}
          <div className="lg:col-span-2">
            <div className="bg-gray-100 rounded-xl p-8" data-testid="catalog-preview">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  ProCatalog 2024
                </h3>
                <p className="text-gray-600">Complete Product Reference Guide</p>
              </div>

              {/* Sample Catalog Pages */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {catalogPages.slice((currentPage - 1) * 2, currentPage * 2).map((page) => {
                  const category = categories.find(cat => cat.slug === page.category);
                  const categoryProducts = getCategoryProducts(page.category);
                  
                  return (
                    <div
                      key={page.id}
                      className="bg-white rounded-lg p-4 shadow-lg"
                      data-testid={`catalog-page-${page.id}`}
                    >
                      <div className="text-xs text-gray-500 mb-2">
                        Page {page.id} - {page.title}
                      </div>
                      <div
                        className="h-32 bg-cover bg-center rounded mb-2"
                        style={{
                          backgroundImage: `url('${category?.image || ""}')`,
                        }}
                      />
                      <div className="text-xs">
                        <div className="font-semibold">{page.title} Section</div>
                        <div className="text-gray-600">
                          {categoryProducts.length} Products
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Page Navigation */}
              <div className="flex justify-center items-center space-x-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  data-testid="button-prev-page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <div className="flex space-x-2">
                  {Array.from({ length: Math.ceil(maxPages / 2) }).map((_, index) => {
                    const pageNum = index + 1;
                    return (
                      <button
                        key={pageNum}
                        className={`w-8 h-8 rounded text-xs transition-colors ${
                          currentPage === pageNum
                            ? "bg-primary text-white"
                            : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                        }`}
                        onClick={() => setCurrentPage(pageNum)}
                        data-testid={`button-page-${pageNum}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(Math.min(Math.ceil(maxPages / 2), currentPage + 1))}
                  disabled={currentPage === Math.ceil(maxPages / 2)}
                  data-testid="button-next-page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Download Options */}
          <div className="space-y-6">
            {/* Complete Catalog */}
            <div className="bg-primary text-white rounded-xl p-6">
              <div className="text-center">
                <Download className="mx-auto text-3xl mb-4 h-12 w-12" />
                <h3 className="text-xl font-bold mb-2">Complete Catalog</h3>
                <p className="mb-6">
                  Download our full product catalog with detailed specifications
                </p>
                <div className="text-sm mb-4 space-y-1">
                  <div>• {products.length}+ Products</div>
                  <div>• Technical Specifications</div>
                  <div>• Application Guidelines</div>
                  <div>• PDF Format (12.5 MB)</div>
                </div>
                <Button
                  className="bg-white text-primary hover:bg-gray-100 w-full"
                  onClick={() => handleDownloadCatalog("complete")}
                  disabled={downloadingCatalog === "complete"}
                  data-testid="button-download-complete"
                >
                  {downloadingCatalog === "complete" ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FileText className="mr-2 h-4 w-4" />
                      Download PDF
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Category-Specific Catalogs */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h3 className="text-lg font-bold mb-4">Category Catalogs</h3>
              <div className="space-y-3">
                {categories.slice(0, 4).map((category) => {
                  const categoryProducts = getCategoryProducts(category.slug);
                  const isDownloading = downloadingCatalog === category.slug;
                  
                  return (
                    <Button
                      key={category.id}
                      variant="outline"
                      className="w-full justify-between p-3 h-auto"
                      onClick={() => handleDownloadCatalog(category.slug)}
                      disabled={isDownloading}
                      data-testid={`button-download-${category.slug}`}
                    >
                      <span className="flex items-center">
                        <span className={`w-3 h-3 rounded mr-3 ${
                          category.slug === 'electronics' ? 'bg-blue-600' :
                          category.slug === 'industrial' ? 'bg-orange-600' :
                          category.slug === 'medical' ? 'bg-green-600' :
                          'bg-purple-600'
                        }`} />
                        <span>
                          {category.name} ({categoryProducts.length} products)
                        </span>
                      </span>
                      {isDownloading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </Button>
                  );
                })}
              </div>
            </div>

            {/* Custom Catalog */}
            <div className="bg-accent text-white rounded-xl p-6">
              <div className="text-center">
                <FileText className="mx-auto text-3xl mb-4 h-12 w-12" />
                <h3 className="text-lg font-bold mb-2">Custom Catalog</h3>
                <p className="text-sm mb-4">
                  Create a personalized catalog with your selected products
                </p>
                <Button
                  className="bg-white text-accent hover:bg-gray-100 w-full"
                  data-testid="button-build-custom"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Build Custom
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import HeroSlider from "@/components/hero-slider";
import CategoryShowcase from "@/components/category-showcase";
import FeaturedProducts from "@/components/featured-products";

export default function Home() {
  return (
    <div>
      <HeroSlider />
      <CategoryShowcase />
      <FeaturedProducts />
    </div>
  );
}

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@shared/schema";

export default function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const { data: slides = [], isLoading } = useQuery<Slider[]>({
    queryKey: ["/api/sliders"],
  });

  useEffect(() => {
    if (slides.length === 0) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  if (isLoading) {
    return (
      <section className="relative h-96 md:h-[500px] overflow-hidden bg-gray-100 flex items-center justify-center">
        <div className="animate-pulse text-gray-500">Loading slider...</div>
      </section>
    );
  }

  if (slides.length === 0) {
    return (
      <section className="relative h-96 md:h-[500px] overflow-hidden bg-gradient-to-r from-primary to-secondary flex items-center justify-center">
        <div className="text-center text-white max-w-4xl mx-auto px-4">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">Welcome to ProCatalog</h2>
          <p className="text-xl md:text-2xl mb-8">Professional Product Showcase</p>
          <Button className="bg-accent hover:bg-accent/90 text-white px-8 py-4 text-lg font-semibold">
            Explore Products
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="relative h-96 md:h-[500px] overflow-hidden" data-testid="hero-slider">
      <div className="slider-container relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`slide absolute inset-0 transition-opacity duration-500 ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `linear-gradient(rgba(30, 64, 175, 0.7), rgba(30, 64, 175, 0.7)), url('${slide.image}')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white max-w-4xl mx-auto px-4">
                <h2 className="text-4xl md:text-6xl font-bold mb-4">
                  {slide.title}
                </h2>
                <p className="text-xl md:text-2xl mb-8">
                  {slide.subtitle}
                </p>
                <Button
                  className="bg-accent hover:bg-accent/90 text-white px-8 py-4 text-lg font-semibold"
                  onClick={() => {
                    if (slide.linkUrl) {
                      window.location.href = slide.linkUrl;
                    }
                  }}
                  data-testid={`button-slide-${index}`}
                >
                  {slide.buttonText}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slider Navigation Dots */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {slides.map((_, index) => (
          <button
            key={index}
            className={`w-3 h-3 rounded-full transition-opacity ${
              index === currentSlide
                ? "bg-white opacity-100"
                : "bg-white opacity-50"
            } hover:opacity-100`}
            onClick={() => goToSlide(index)}
            data-testid={`button-slide-dot-${index}`}
          />
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white p-2 rounded-full transition-all"
        onClick={prevSlide}
        data-testid="button-slide-prev"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-75 text-white p-2 rounded-full transition-all"
        onClick={nextSlide}
        data-testid="button-slide-next"
      >
        <ChevronRight className="h-6 w-6" />
      </button>
    </section>
  );
}

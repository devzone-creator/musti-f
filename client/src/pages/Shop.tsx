import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import ProductCard from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  hoverImage?: string;
  description: string;
  badge?: "New" | "Hot" | "Sale" | "Limited";
  rating?: number;
  reviews?: number;
  sold?: number;
  freeShipping?: boolean;
}

const Shop = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  const allProducts: Product[] = [
    {
      id: 1,
      name: "Ankara Print Dress",
      price: 89.99,
      originalPrice: 129.99,
      image: "https://images.unsplash.com/photo-1572495532056-c6c8e96d3a63?w=800&q=80",
      hoverImage: "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80",
      description: "Vibrant Ankara print dress with modern silhouette",
      badge: "Hot",
      rating: 4.8,
      reviews: 156,
      sold: 1234,
      freeShipping: true,
    },
    {
      id: 2,
      name: "Kente Cloth Wrap",
      price: 65.00,
      originalPrice: 85.00,
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&q=80",
      description: "Traditional Kente cloth wrap, handwoven",
      badge: "Sale",
      rating: 4.9,
      reviews: 203,
      sold: 2156,
      freeShipping: true,
    },
    {
      id: 3,
      name: "Dashiki Shirt",
      price: 45.00,
      image: "https://images.unsplash.com/photo-1602810318660-d2c46b04d7d1?w=800&q=80",
      hoverImage: "https://images.unsplash.com/photo-1583391733981-5aec7b808086?w=800&q=80",
      description: "Classic dashiki shirt with intricate embroidery",
      badge: "New",
      rating: 4.7,
      reviews: 89,
      sold: 567,
      freeShipping: false,
    },
    {
      id: 4,
      name: "Beaded Necklace",
      price: 35.00,
      originalPrice: 50.00,
      image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      description: "Handcrafted beaded necklace with traditional patterns",
      rating: 4.6,
      reviews: 124,
      sold: 891,
      freeShipping: false,
    },
    {
      id: 5,
      name: "African Print Headwrap",
      price: 25.00,
      image: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=800&q=80",
      description: "Colorful headwrap with authentic African print",
      badge: "Limited",
      rating: 4.8,
      reviews: 342,
      sold: 3421,
      freeShipping: true,
    },
    {
      id: 6,
      name: "Boubou Robe",
      price: 120.00,
      originalPrice: 180.00,
      image: "https://images.unsplash.com/photo-1583391733981-5aec7b808086?w=800&q=80",
      hoverImage: "https://images.unsplash.com/photo-1562572159-4efc207f5aff?w=800&q=80",
      description: "Elegant boubou robe for special occasions",
      badge: "Hot",
      rating: 4.9,
      reviews: 178,
      sold: 456,
      freeShipping: true,
    },
  ];

  const filteredProducts = allProducts.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="py-8 md:py-16 flex-1">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-4 text-secondary">
            Shop Our Collection
          </h1>
          <p className="text-center text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover authentic African fashion pieces, handcrafted with care and celebrating our rich heritage.
          </p>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="md:w-auto">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Filters
            </Button>
          </div>

          {/* Products Grid */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-xl">No products found matching "{searchQuery}"</p>
            </div>
          )}
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
};

export default Shop;

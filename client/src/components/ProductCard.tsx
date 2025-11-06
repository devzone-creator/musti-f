import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ShoppingCart, Heart, Star } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";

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

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const { addToCart: addToCartContext } = useCart();

  const addToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCartContext({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
    toast.success(`${product.name} added to cart!`);
  };

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsFavorite(!isFavorite);
    toast.success(isFavorite ? "Removed from wishlist" : "Added to wishlist");
  };

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link to={`/product/${product.id}`}>
      <div
        className="group relative bg-card rounded-lg overflow-hidden shadow-card hover:shadow-elegant transition-all duration-300 hover:-translate-y-2 animate-scale-in"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
          {product.badge && (
            <Badge
              className={`${
                product.badge === "Hot"
                  ? "bg-primary text-primary-foreground"
                  : product.badge === "Sale"
                  ? "bg-accent text-accent-foreground"
                  : product.badge === "New"
                  ? "bg-secondary text-secondary-foreground"
                  : "bg-destructive text-destructive-foreground"
              } shadow-md`}
            >
              {product.badge}
            </Badge>
          )}
          {discount > 0 && (
            <Badge className="bg-destructive text-destructive-foreground shadow-md">
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={toggleFavorite}
          className="absolute top-3 right-3 z-10 bg-card/80 backdrop-blur-sm p-2 rounded-full shadow-md hover:bg-card transition-smooth"
        >
          <Heart
            className={`w-5 h-5 ${
              isFavorite ? "fill-primary text-primary" : "text-muted-foreground"
            }`}
          />
        </button>

        {/* Image */}
        <div className="relative h-64 overflow-hidden bg-muted">
          <img
            src={isHovered && product.hoverImage ? product.hoverImage : product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Quick Add Button */}
          <div
            className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent transition-all duration-300 ${
              isHovered ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
            }`}
          >
            <Button
              onClick={addToCart}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Quick Add
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-lg font-bold mb-2 text-secondary line-clamp-2 group-hover:text-primary transition-smooth">
            {product.name}
          </h3>

          {/* Rating & Social Proof */}
          {(product.rating || product.sold) && (
            <div className="flex items-center gap-3 mb-2 text-sm">
              {product.rating && (
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-accent text-accent" />
                  <span className="font-semibold">{product.rating}</span>
                  {product.reviews && (
                    <span className="text-muted-foreground">({product.reviews})</span>
                  )}
                </div>
              )}
              {product.sold && (
                <span className="text-muted-foreground">{product.sold.toLocaleString()} sold</span>
              )}
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>

          {/* Free Shipping Badge */}
          {product.freeShipping && (
            <Badge variant="outline" className="border-accent text-accent">
              Free Shipping
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;

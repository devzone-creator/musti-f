import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const Home = () => {
  const collections = [
    {
      title: "Traditional Wear",
      description: "Authentic African garments for special occasions",
      image: "https://images.unsplash.com/photo-1509319117872-83c7c31e8f3f?w=800&q=80",
    },
    {
      title: "Modern Fusion",
      description: "Contemporary designs with African heritage",
      image: "https://images.unsplash.com/photo-1544957992-20327b7944a5?w=800&q=80",
    },
    {
      title: "Accessories",
      description: "Handcrafted jewelry and accessories",
      image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    },
  ];

  const testimonials = [
    {
      name: "Amara Johnson",
      text: "The quality and authenticity of ATC AfriGlam's pieces are unmatched. I always receive compliments!",
    },
    {
      name: "Kwame Mensah",
      text: "Finally, a place where I can find beautiful African fashion online. Highly recommend!",
    },
    {
      name: "Zuri Okafor",
      text: "Every piece tells a story. I'm proud to wear ATC AfriGlam and celebrate my heritage.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="gradient-hero text-white py-24 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-fade-in">
            Welcome to ATC AfriGlam
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto opacity-95">
            Elevate your style with authentic African fashion!
          </p>
          <Link to="/shop">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-lg px-8 py-6 shadow-elegant">
              Shop Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-secondary">
            Featured Collections
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {collections.map((collection, index) => (
              <Card key={index} className="overflow-hidden shadow-card hover:shadow-elegant transition-smooth hover:-translate-y-1">
                <img
                  src={collection.image}
                  alt={collection.title}
                  className="w-full h-64 object-cover"
                />
                <CardContent className="p-6 gradient-card">
                  <h3 className="text-2xl font-bold mb-2 text-secondary">{collection.title}</h3>
                  <p className="text-muted-foreground mb-4">{collection.description}</p>
                  <Link to="/shop">
                    <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-smooth">
                      Explore
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Preview */}
      <section className="bg-card py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-secondary">
                Our Mission
              </h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                At ATC AfriGlam, we are dedicated to celebrating the rich heritage of African fashion. 
                Our mission is to provide authentic, high-quality apparel and accessories that reflect 
                the vibrant cultures and traditions of Africa.
              </p>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                We work directly with artisans across the continent to bring you unique pieces that 
                tell a story and make a difference.
              </p>
              <Link to="/about">
                <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                  Learn More About Us
                </Button>
              </Link>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1562572159-4efc207f5aff?w=800&q=80"
                alt="African artisans"
                className="rounded-lg shadow-elegant w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12 text-secondary">
            What Our Customers Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="shadow-card hover:shadow-elegant transition-smooth">
                <CardContent className="p-6">
                  <p className="text-muted-foreground italic mb-4">"{testimonial.text}"</p>
                  <p className="font-semibold text-secondary">- {testimonial.name}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
};

export default Home;

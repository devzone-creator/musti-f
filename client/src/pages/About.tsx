import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Newsletter from "@/components/Newsletter";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Users, Globe } from "lucide-react";

const About = () => {
  const values = [
    {
      icon: Heart,
      title: "Authenticity",
      description: "We source directly from African artisans to ensure genuine, high-quality products.",
    },
    {
      icon: Users,
      title: "Community",
      description: "We support local communities and fair trade practices across the continent.",
    },
    {
      icon: Globe,
      title: "Heritage",
      description: "We celebrate and preserve African cultural traditions through fashion.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 text-secondary">
            About ATC AfriGlam
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <img
                src="https://images.unsplash.com/photo-1562572159-4efc207f5aff?w=800&q=80"
                alt="African artisans creating traditional fabrics"
                className="rounded-lg shadow-elegant w-full"
              />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-6 text-secondary">Our Mission</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                At ATC AfriGlam, we are dedicated to celebrating the rich heritage of African fashion. 
                Our mission is to provide authentic, high-quality apparel and accessories that reflect 
                the vibrant cultures and traditions of Africa.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                We believe that fashion is more than just clothing—it's a powerful expression of 
                identity, culture, and artistry. By connecting customers with the finest African 
                craftsmanship, we help preserve traditional techniques while supporting artisan 
                communities across the continent.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Every purchase you make contributes to sustaining these time-honored traditions 
                and empowering the talented individuals who create these beautiful pieces.
              </p>
            </div>
          </div>

          <div className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12 text-secondary">Our Values</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <Card key={index} className="shadow-card hover:shadow-elegant transition-smooth text-center">
                    <CardContent className="p-8">
                      <div className="flex justify-center mb-4">
                        <div className="bg-primary/10 p-4 rounded-full">
                          <Icon className="w-8 h-8 text-primary" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold mb-3 text-secondary">{value.title}</h3>
                      <p className="text-muted-foreground">{value.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <h2 className="text-3xl font-bold mb-6 text-secondary">Our Story</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                ATC AfriGlam was founded with a simple yet powerful vision: to make authentic African 
                fashion accessible to everyone while honoring the artisans who create it.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Our journey began when our founder, inspired by the vibrant markets and skilled 
                craftspeople of West Africa, recognized the need for a platform that could connect 
                these talented artisans with a global audience.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Today, we work with dozens of artisan cooperatives across Africa, ensuring fair 
                wages, sustainable practices, and the preservation of traditional craftsmanship 
                for future generations.
              </p>
            </div>
            <div className="order-1 md:order-2">
              <img
                src="https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=800&q=80"
                alt="Our story"
                className="rounded-lg shadow-elegant w-full"
              />
            </div>
          </div>
        </div>
      </section>

      <Newsletter />
      <Footer />
    </div>
  );
};

export default About;

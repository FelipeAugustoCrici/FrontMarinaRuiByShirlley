import HeroSection from '../../components/sections/HeroSection';
import CategoriesSection from '../../components/sections/CategoriesSection';
import FeaturedProducts from '../../components/sections/FeaturedProducts';
import TestimonialsSection from '../../components/sections/TestimonialsSection';
import NewsletterSection from '../../components/sections/NewsletterSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <FeaturedProducts />
      <TestimonialsSection />
      <NewsletterSection />
    </>
  );
}

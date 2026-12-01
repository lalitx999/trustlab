// app/(public)/page.tsx
import Header from '@/components/public/Header';
import HeroBanner from '@/components/public/HeroBanner';
import WhyTrustLab from '@/components/public/WhyTrustLab';
import CheckpointsCarousel from '@/components/public/CheckpointsCarousel';
import ProcessSteps from '@/components/public/ProcessSteps';
import BrandsProducts from '@/components/public/BrandsProducts';
import TrusteeSection from '@/components/public/TrusteeSection';
import Footer from '@/components/public/Footer';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <HeroBanner />
      <WhyTrustLab />
      <CheckpointsCarousel />
      <ProcessSteps />
      <BrandsProducts />
      <TrusteeSection />
      <Footer />
    </main>
  );
}
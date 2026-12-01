import BookingWizard from '@/components/public/BookingWizard';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';

export default function BookingPage() {
  return (
    <>
      <Header />
      <main className="px-4 py-12 bg-neutral-50/50 min-h-screen">
        <BookingWizard />
      </main>
      <Footer />
    </>
  );
}

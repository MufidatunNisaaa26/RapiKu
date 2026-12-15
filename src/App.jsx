import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './components/HomePage';
import ServicesPage from './components/ServicesPage';
import BookingPage from './components/BookingPage';
import PartnerPage from './components/PartnerPage';
import PartnerPortalPage from './components/PartnerPortalPage';
import TrackingPage from './components/TrackingPage';
import AdminPage from './components/AdminPage';
import Footer from './components/Footer';

// Routing Bersih Berdasarkan Alur & Peran User (tanpa #)
const USER_ROUTES = {
  // 1. User Pelanggan: Beranda -> Layanan -> Pesan -> Pesanan Saya
  customer: {
    home: '/',
    services: '/layanan',
    booking: '/pesan',
    tracking: '/pesanan-saya',
  },
  // 2. User Mitra: Daftar Mitra -> Dashboard Mitra
  partner: {
    partner: '/mitra/daftar',
    'partner-portal': '/mitra/dashboard',
  },
  // 3. User Admin: Dashboard Admin (Verifikasi Mitra)
  admin: {
    admin: '/admin',
  },
};

const PATH_TO_PAGE = Object.values(USER_ROUTES).reduce((acc, roleRoutes) => {
  Object.entries(roleRoutes).forEach(([pageKey, path]) => {
    acc[path] = pageKey;
  });
  return acc;
}, {});

const PAGE_TO_PATH = Object.values(USER_ROUTES).reduce((acc, roleRoutes) => {
  Object.entries(roleRoutes).forEach(([pageKey, path]) => {
    acc[pageKey] = path;
  });
  return acc;
}, {});

function getPageFromLocation() {
  const cleanPath = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_PAGE[cleanPath] || 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(getPageFromLocation);
  const [selectedService, setSelectedService] = useState('clean');
  const [selectedServiceItemId, setSelectedServiceItemId] = useState(null);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPage(getPageFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = (page) => {
    const targetPath = PAGE_TO_PATH[page] || '/';
    setCurrentPage(page);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedService(categoryId);
    handleNavigate('services');
  };

  const handleSelectServiceAndBook = (categoryId, serviceItemId = null) => {
    setSelectedService(categoryId);
    setSelectedServiceItemId(serviceItemId);
    handleNavigate('booking');
  };

  const isPrivateView = currentPage === 'admin' || currentPage === 'partner-portal';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 font-sans">
      {!isPrivateView && <Navbar currentPage={currentPage} onNavigate={handleNavigate} />}

      <div className="flex-1">
        {currentPage === 'home' && (
          <HomePage onNavigate={handleNavigate} onSelectCategory={handleSelectCategory} />
        )}
        {currentPage === 'services' && (
          <ServicesPage
            initialCategory={selectedService}
            onSelectServiceAndBook={handleSelectServiceAndBook}
          />
        )}
        {currentPage === 'booking' && (
          <BookingPage
            initialService={selectedService}
            initialServiceId={selectedServiceItemId}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'partner' && <PartnerPage onNavigate={handleNavigate} />}
        {currentPage === 'partner-portal' && <PartnerPortalPage onNavigate={handleNavigate} />}
        {currentPage === 'tracking' && <TrackingPage onNavigate={handleNavigate} />}
        {currentPage === 'admin' && <AdminPage />}
      </div>

      {currentPage === 'home' && <Footer onNavigate={handleNavigate} />}
    </div>
  );
}

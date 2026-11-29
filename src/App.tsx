import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import DebtorsPage from "./pages/DebtorsPage";
import DebtorDetail from "./pages/DebtorDetail";
import LettersPage from "./pages/LettersPage";
import PaymentsPage from "./pages/PaymentsPage";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import { StoreProvider } from "./data/store";
import FieldSite from "./pages/FieldSite";
import NewsPage from "./pages/NewsPage";
import AboutPage from "./pages/AboutPage";
import ChurchAdmin from "./pages/ChurchAdmin";
import NotFound from "./pages/NotFound";
import TeamPage from "./pages/TeamPage";
import ChurchesPage from "./pages/ChurchesPage";
import ResetPassword from "./pages/ResetPassword";
import LivePage from "./pages/LivePage";
import CustomPage from "./pages/CustomPage";
import GalleryPage from "./pages/GalleryPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import SiteFavicon from "./components/church/SiteFavicon";
import CareersPage from './pages/CareersPage';
import InformationPage from "./pages/InformationPage";
import SitePromotions from "./components/church/SitePromotions";
import AdventistIdentityRail from "./components/church/AdventistIdentityRail";
import GovernancePage from './pages/GovernancePage';
import EventRegistrationPage from './pages/EventRegistrationPage';
import HashNavigation from './components/church/HashNavigation';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <StoreProvider>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <HashNavigation />
        <AdventistIdentityRail />
        <SiteFavicon />
        <SitePromotions />
        <Routes>
          <Route path="/" element={<FieldSite />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/news/:id" element={<NewsPage />} />
          <Route path="/admin" element={<ChurchAdmin />} />
          <Route path="/contacts" element={<InformationPage kind="contacts" />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/privacy-policy" element={<InformationPage kind="privacy" />} />
          <Route path="/cookies" element={<InformationPage kind="cookies" />} />
          <Route path="/history" element={<InformationPage kind="history" />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/ministries" element={<Navigate to="/departments" replace />} />
          <Route path="/ministries/:id" element={<DepartmentsPage />} />
          <Route path="/about/leadership/:slug" element={<GovernancePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/gallery/:id" element={<GalleryPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/departments/:id" element={<DepartmentsPage />} />
          <Route path="/events" element={<NewsPage />} />
          <Route path="/events/:id" element={<NewsPage />} />
          <Route path="/events/:id/register" element={<EventRegistrationPage />} />
          <Route path="/live" element={<LivePage />} />
          <Route path="/p/:slug" element={<CustomPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/churches" element={<ChurchesPage />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<AppLayout />}>
            <Route path="/app" element={<Dashboard />} />
            <Route path="/debtors" element={<DebtorsPage />} />
            <Route path="/debtors/:id" element={<DebtorDetail />} />
            <Route path="/letters" element={<LettersPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </StoreProvider>
  </QueryClientProvider>
);

export default App;

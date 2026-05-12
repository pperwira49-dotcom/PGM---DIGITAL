import { useState, useEffect } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { MobileShell } from "@/components/MobileShell";
import { SplashScreen } from "@/components/SplashScreen";
import { AuthProvider } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import DashboardPage from "@/pages/dashboard";
import WalletPage from "@/pages/wallet";
import PulsaPage from "@/pages/pulsa";
import PLNPage from "@/pages/pln";
import TransferPage from "@/pages/transfer";
import ScanPage from "@/pages/scan";
import HistoryPage from "@/pages/history";
import MerchantPage from "@/pages/merchant";
import ShoppingPage from "@/pages/shopping";
import TicketPage from "@/pages/ticket";
import ProfilePage from "@/pages/profile";
import TopUpPage from "@/pages/topup";
import DANAPage from "@/pages/dana";
import OVOPage from "@/pages/ovo";
import GoPAYPage from "@/pages/gopay";
import MyQRPage from "@/pages/myqr";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function P({ page }: { page: React.ComponentType }) {
  return <ProtectedRoute component={page} />;
}

function Router() {
  return (
    <MobileShell>
      <AnimatePresence mode="wait">
        <Switch>
          <Route path="/" component={LoginPage} />
          <Route path="/login" component={LoginPage} />
          <Route path="/register" component={RegisterPage} />
          <Route path="/dashboard" component={() => <P page={DashboardPage} />} />
          <Route path="/wallet" component={() => <P page={WalletPage} />} />
          <Route path="/pulsa" component={() => <P page={PulsaPage} />} />
          <Route path="/pln" component={() => <P page={PLNPage} />} />
          <Route path="/transfer" component={() => <P page={TransferPage} />} />
          <Route path="/scan" component={() => <P page={ScanPage} />} />
          <Route path="/history" component={() => <P page={HistoryPage} />} />
          <Route path="/merchant" component={() => <P page={MerchantPage} />} />
          <Route path="/shopping" component={() => <P page={ShoppingPage} />} />
          <Route path="/ticket" component={() => <P page={TicketPage} />} />
          <Route path="/profile" component={() => <P page={ProfilePage} />} />
          <Route path="/topup" component={() => <P page={TopUpPage} />} />
          <Route path="/dana" component={() => <P page={DANAPage} />} />
          <Route path="/ovo" component={() => <P page={OVOPage} />} />
          <Route path="/gopay" component={() => <P page={GoPAYPage} />} />
          <Route path="/myqr" component={() => <P page={MyQRPage} />} />
          <Route component={NotFound} />
        </Switch>
      </AnimatePresence>
    </MobileShell>
  );
}

function AppShell() {
  const [splash, setSplash] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2200);
    const hideTimer = setTimeout(() => setSplash(false), 2700);
    return () => { clearTimeout(fadeTimer); clearTimeout(hideTimer); };
  }, []);

  return (
    <>
      <AnimatePresence>
        {splash && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            animate={{ opacity: fadeOut ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 z-[9999]"
          >
            <SplashScreen />
          </motion.div>
        )}
      </AnimatePresence>

      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Router />
      </WouterRouter>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

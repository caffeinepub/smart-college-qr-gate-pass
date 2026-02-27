import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useCallerUserProfile } from "./hooks/useQueries";
import LoginPage from "./pages/LoginPage";
import PendingSetupPage from "./pages/PendingSetupPage";
import AdminDashboard from "./pages/AdminDashboard";
import WatchmanDashboard from "./pages/WatchmanDashboard";

function LoadingScreen({ message }: { message: string }) {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={{ background: "oklch(0.18 0.06 258)" }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-4"
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: "oklch(0.28 0.09 255 / 0.2)" }}
        >
          <Loader2
            size={28}
            className="animate-spin"
            style={{ color: "oklch(0.72 0.17 55)" }}
          />
        </div>
        <p
          className="text-sm font-medium"
          style={{ color: "oklch(0.65 0.04 255)" }}
        >
          {message}
        </p>
      </motion.div>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const {
    data: profile,
    isLoading: isProfileLoading,
    error: profileError,
  } = useCallerUserProfile();

  // Set page title
  useEffect(() => {
    document.title = "Smart College QR Gate Pass System";
  }, []);

  // Not authenticated yet — show login
  if (!identity) {
    if (isInitializing) {
      return <LoadingScreen message="Initializing..." />;
    }
    return (
      <AnimatePresence mode="wait">
        <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <LoginPage />
          <Toaster position="top-right" richColors />
        </motion.div>
      </AnimatePresence>
    );
  }

  // Authenticated, loading profile
  if (isProfileLoading) {
    return <LoadingScreen message="Loading your profile..." />;
  }

  // Error loading profile
  if (profileError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "oklch(0.12 0.04 260)" }}
      >
        <div className="text-center p-8">
          <p className="text-sm" style={{ color: "oklch(0.68 0.22 28)" }}>
            Failed to load profile. Please try again.
          </p>
        </div>
      </div>
    );
  }

  // No profile → pending setup
  if (!profile) {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <PendingSetupPage />
          <Toaster position="top-right" richColors />
        </motion.div>
      </AnimatePresence>
    );
  }

  // Route by role
  if (profile.role === "admin") {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <AdminDashboard profile={profile} />
          <Toaster position="top-right" richColors />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (profile.role === "watchman") {
    return (
      <AnimatePresence mode="wait">
        <motion.div key="watchman" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <WatchmanDashboard profile={profile} />
          <Toaster position="top-right" richColors />
        </motion.div>
      </AnimatePresence>
    );
  }

  // Unknown role
  return (
    <AnimatePresence mode="wait">
      <motion.div key="pending-role" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <PendingSetupPage />
        <Toaster position="top-right" richColors />
      </motion.div>
    </AnimatePresence>
  );
}

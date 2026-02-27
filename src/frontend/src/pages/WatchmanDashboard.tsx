import { useState } from "react";
import { motion } from "motion/react";
import { Shield, QrCode, Activity, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import type { UserProfile } from "../backend.d";
import QRScanner from "../components/QRScanner";
import ActivityLogsTab from "../components/ActivityLogsTab";

interface WatchmanDashboardProps {
  profile: UserProfile;
}

type ActiveView = "scanner" | "logs";

export default function WatchmanDashboard({ profile }: WatchmanDashboardProps) {
  const { clear } = useInternetIdentity();
  const [activeView, setActiveView] = useState<ActiveView>("scanner");

  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(0.12 0.05 260)" }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-40"
        style={{
          background: "oklch(0.15 0.06 260)",
          borderBottom: "1px solid oklch(0.22 0.07 258)",
          boxShadow: "0 2px 16px oklch(0.06 0.04 260 / 0.4)",
        }}
      >
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "oklch(0.72 0.17 55 / 0.15)" }}
            >
              <Shield size={18} style={{ color: "oklch(0.72 0.17 55)" }} />
            </div>
            <div>
              <h1
                className="text-sm font-bold"
                style={{
                  color: "oklch(0.97 0.01 240)",
                  fontFamily: "Bricolage Grotesque, system-ui, sans-serif",
                }}
              >
                Gate Pass Scanner
              </h1>
              <p className="text-xs" style={{ color: "oklch(0.55 0.04 255)" }}>
                {profile.name}
              </p>
            </div>
          </div>

          <Button
            onClick={() => clear()}
            size="sm"
            variant="ghost"
            className="h-8 gap-2 text-xs"
            style={{ color: "oklch(0.55 0.04 255)" }}
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      </header>

      {/* View toggle */}
      <div
        className="sticky top-16 z-30 px-4 py-3"
        style={{
          background: "oklch(0.14 0.055 260)",
          borderBottom: "1px solid oklch(0.20 0.065 258)",
        }}
      >
        <div className="max-w-2xl mx-auto">
          <div
            className="flex rounded-xl p-1 gap-1"
            style={{ background: "oklch(0.18 0.06 258)" }}
          >
            <button
              type="button"
              onClick={() => setActiveView("scanner")}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200"
              style={
                activeView === "scanner"
                  ? {
                      background: "oklch(0.28 0.09 255)",
                      color: "oklch(0.97 0.01 240)",
                    }
                  : {
                      color: "oklch(0.60 0.04 255)",
                    }
              }
            >
              <QrCode size={14} />
              Scanner
            </button>
            <button
              type="button"
              onClick={() => setActiveView("logs")}
              className="flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200"
              style={
                activeView === "logs"
                  ? {
                      background: "oklch(0.28 0.09 255)",
                      color: "oklch(0.97 0.01 240)",
                    }
                  : {
                      color: "oklch(0.60 0.04 255)",
                    }
              }
            >
              <Activity size={14} />
              My Logs
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {activeView === "scanner" ? (
          <motion.div
            key="scanner"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Scanner header */}
            <div className="mb-4">
              <h2
                className="text-lg font-semibold"
                style={{
                  color: "oklch(0.97 0.01 240)",
                  fontFamily: "Bricolage Grotesque, system-ui, sans-serif",
                }}
              >
                QR Code Scanner
              </h2>
              <p className="text-sm mt-0.5" style={{ color: "oklch(0.55 0.04 255)" }}>
                Point the camera at a student's gate pass QR code
              </p>
            </div>

            <QRScanner watchmanId={profile.userId} />

            {/* Instructions */}
            <div
              className="mt-4 rounded-xl p-4"
              style={{
                background: "oklch(0.18 0.06 258)",
                border: "1px solid oklch(0.24 0.07 258)",
              }}
            >
              <h3 className="text-xs font-semibold uppercase tracking-wide mb-2.5" style={{ color: "oklch(0.65 0.04 255)" }}>
                How to scan
              </h3>
              <div className="space-y-1.5">
                {[
                  "Student opens their QR gate pass",
                  "Press 'Start Scanning' to activate camera",
                  "Point camera at the QR code",
                  "Green screen = access granted",
                ].map((step, i) => (
                  <div key={step} className="flex items-start gap-2">
                    <span
                      className="text-xs font-mono w-4 shrink-0 mt-0.5"
                      style={{ color: "oklch(0.72 0.17 55)" }}
                    >
                      {i + 1}.
                    </span>
                    <span className="text-xs" style={{ color: "oklch(0.72 0.06 255)" }}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="logs"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Logs header */}
            <div className="mb-4">
              <h2
                className="text-lg font-semibold"
                style={{
                  color: "oklch(0.97 0.01 240)",
                  fontFamily: "Bricolage Grotesque, system-ui, sans-serif",
                }}
              >
                My Scan History
              </h2>
              <p className="text-sm mt-0.5" style={{ color: "oklch(0.55 0.04 255)" }}>
                All gate scans performed by you
              </p>
            </div>

            {/* Logs in a white card */}
            <div
              className="rounded-2xl overflow-hidden p-5"
              style={{
                background: "oklch(1 0 0)",
                border: "1px solid oklch(0.90 0.02 240)",
              }}
            >
              <ActivityLogsTab filterWatchmanId={profile.userId} />
            </div>
          </motion.div>
        )}

        {/* Footer */}
        <p className="text-xs text-center mt-6" style={{ color: "oklch(0.40 0.03 255)" }}>
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "oklch(0.72 0.17 55)" }}
            className="hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </main>
    </div>
  );
}

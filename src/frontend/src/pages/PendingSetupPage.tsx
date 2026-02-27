import { motion } from "motion/react";
import { Clock, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function PendingSetupPage() {
  const { clear, identity } = useInternetIdentity();

  return (
    <div className="min-h-screen institution-gradient flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 30%, oklch(0.35 0.09 255 / 0.15) 0%, transparent 50%)`,
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        <div
          className="rounded-2xl overflow-hidden p-8 text-center"
          style={{
            background: "oklch(1 0 0 / 0.04)",
            backdropFilter: "blur(20px)",
            border: "1px solid oklch(0.85 0.02 240 / 0.15)",
            boxShadow: "0 32px 80px oklch(0.08 0.04 260 / 0.5)",
          }}
        >
          <div
            className="w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center"
            style={{ background: "oklch(0.72 0.17 55 / 0.12)" }}
          >
            <Clock size={32} style={{ color: "oklch(0.72 0.17 55)" }} />
          </div>

          <h1
            className="text-2xl font-bold mb-3"
            style={{ color: "oklch(0.97 0.01 240)", fontFamily: "Bricolage Grotesque, system-ui, sans-serif" }}
          >
            Account Pending Setup
          </h1>

          <p className="text-sm mb-2" style={{ color: "oklch(0.78 0.04 240)" }}>
            Your Internet Identity is registered, but no profile has been linked to this account yet.
          </p>

          <p className="text-sm mb-6" style={{ color: "oklch(0.60 0.03 240)" }}>
            Principal ID:{" "}
            <span
              className="font-mono text-xs break-all"
              style={{ color: "oklch(0.72 0.17 55)" }}
            >
              {identity?.getPrincipal().toString()}
            </span>
          </p>

          <div
            className="rounded-xl p-4 mb-6 text-left"
            style={{
              background: "oklch(0.72 0.17 55 / 0.08)",
              border: "1px solid oklch(0.72 0.17 55 / 0.2)",
            }}
          >
            <div className="flex items-start gap-3">
              <Shield size={16} className="mt-0.5 shrink-0" style={{ color: "oklch(0.72 0.17 55)" }} />
              <p className="text-xs" style={{ color: "oklch(0.78 0.04 240)" }}>
                Contact your system administrator to have your profile set up. Provide them with your Principal ID above.
              </p>
            </div>
          </div>

          <Button
            onClick={() => clear()}
            variant="outline"
            className="w-full"
            style={{
              borderColor: "oklch(0.85 0.02 240 / 0.2)",
              color: "oklch(0.78 0.04 240)",
              background: "transparent",
            }}
          >
            Sign Out
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

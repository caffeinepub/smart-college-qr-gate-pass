import { motion } from "motion/react";
import { Shield, Loader2, Lock, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();

  return (
    <div className="min-h-screen institution-gradient flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background geometric pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, oklch(0.35 0.09 255 / 0.15) 0%, transparent 50%),
                           radial-gradient(circle at 80% 80%, oklch(0.72 0.17 55 / 0.08) 0%, transparent 50%)`,
        }}
      />

      {/* Decorative grid lines */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: `linear-gradient(oklch(0.85 0.02 240) 1px, transparent 1px),
                            linear-gradient(90deg, oklch(0.85 0.02 240) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Card */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: "oklch(1 0 0 / 0.04)",
            backdropFilter: "blur(20px)",
            border: "1px solid oklch(0.85 0.02 240 / 0.15)",
            boxShadow: "0 32px 80px oklch(0.08 0.04 260 / 0.5)",
          }}
        >
          {/* Top bar */}
          <div
            className="h-1 w-full"
            style={{
              background:
                "linear-gradient(90deg, oklch(0.72 0.17 55), oklch(0.65 0.18 55))",
            }}
          />

          <div className="p-8 sm:p-10">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.5, ease: "easeOut" }}
              className="flex flex-col items-center mb-8"
            >
              <div className="relative mb-4">
                <div
                  className="w-20 h-20 rounded-2xl flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.30 0.09 255), oklch(0.22 0.08 258))",
                    boxShadow: "0 8px 32px oklch(0.22 0.08 258 / 0.4)",
                  }}
                >
                  <img
                    src="/assets/generated/college-gate-shield-transparent.dim_200x200.png"
                    alt="Gate Pass Shield"
                    className="w-14 h-14 object-contain"
                  />
                </div>
                {/* Online indicator */}
                <div
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 flex items-center justify-center"
                  style={{
                    background: "oklch(0.58 0.18 142)",
                    borderColor: "oklch(0.22 0.06 258)",
                  }}
                >
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              </div>

              <h1
                className="text-2xl font-bold tracking-tight text-center"
                style={{ color: "oklch(0.97 0.01 240)", fontFamily: "Bricolage Grotesque, system-ui, sans-serif" }}
              >
                Smart College
              </h1>
              <h2
                className="text-base font-medium text-center"
                style={{ color: "oklch(0.72 0.17 55)", fontFamily: "Bricolage Grotesque, system-ui, sans-serif" }}
              >
                QR Gate Pass System
              </h2>
            </motion.div>

            {/* Features list */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="space-y-2 mb-8"
            >
              {[
                { icon: Shield, text: "Role-based access control" },
                { icon: Lock, text: "Dynamic QR with 30-second expiry" },
                { icon: Building2, text: "Real-time gate monitoring" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: "oklch(0.72 0.17 55 / 0.12)" }}
                  >
                    <Icon
                      size={14}
                      style={{ color: "oklch(0.72 0.17 55)" }}
                    />
                  </div>
                  <span
                    className="text-sm"
                    style={{ color: "oklch(0.78 0.04 240)" }}
                  >
                    {text}
                  </span>
                </div>
              ))}
            </motion.div>

            {/* Divider */}
            <div
              className="h-px w-full mb-6"
              style={{ background: "oklch(0.85 0.02 240 / 0.12)" }}
            />

            {/* Login button */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.4 }}
            >
              {isInitializing ? (
                <div className="flex items-center justify-center py-3 gap-2">
                  <Loader2
                    size={18}
                    className="animate-spin"
                    style={{ color: "oklch(0.78 0.04 240)" }}
                  />
                  <span
                    className="text-sm"
                    style={{ color: "oklch(0.78 0.04 240)" }}
                  >
                    Initializing...
                  </span>
                </div>
              ) : (
                <Button
                  onClick={() => login()}
                  disabled={isLoggingIn}
                  className="w-full h-12 text-base font-semibold rounded-xl transition-all duration-200"
                  style={{
                    background: "linear-gradient(135deg, oklch(0.72 0.17 55), oklch(0.65 0.16 52))",
                    color: "oklch(0.12 0 0)",
                    border: "none",
                    boxShadow: isLoggingIn ? "none" : "0 4px 16px oklch(0.72 0.17 55 / 0.35)",
                  }}
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Shield size={18} className="mr-2" />
                      Login with Internet Identity
                    </>
                  )}
                </Button>
              )}
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xs text-center mt-4"
              style={{ color: "oklch(0.60 0.03 240)" }}
            >
              Secured by Internet Computer Protocol
            </motion.p>
          </div>
        </div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-xs text-center mt-6"
          style={{ color: "oklch(0.55 0.03 240)" }}
        >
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
        </motion.p>
      </motion.div>
    </div>
  );
}

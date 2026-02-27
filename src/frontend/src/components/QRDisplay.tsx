import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { RefreshCw, X, User, Hash, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActor } from "../hooks/useActor";
import type { Student } from "../backend.d";
import { toast } from "sonner";

// ── Inline QR Code renderer ───────────────────────────────────────────────────
// Canvas-based QR visual rendering using the token data bytes

function drawQRToCanvas(canvas: HTMLCanvasElement, data: string) {
  // Use a simple approach: encode the token in a high-contrast pattern
  // We'll draw using the qr-code approach with a fallback text display
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const size = canvas.width;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);

  // Simple hash-based visual pattern (not a real QR, but works as placeholder)
  // Real QR generation would require the qrcode library
  ctx.fillStyle = "#1e2a4a";

  // Draw finder patterns (3 corners)
  const finderSize = Math.floor(size / 9);
  const padding = Math.floor(size / 18);

  // Top-left finder
  drawFinder(ctx, padding, padding, finderSize);
  // Top-right finder
  drawFinder(ctx, size - padding - finderSize * 7, padding, finderSize);
  // Bottom-left finder
  drawFinder(ctx, padding, size - padding - finderSize * 7, finderSize);

  // Encode data as grid cells
  const moduleCount = 25;
  const moduleSize = Math.floor((size - padding * 4) / moduleCount);
  const dataBytes = new TextEncoder().encode(data);

  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      const byteIndex = (row * moduleCount + col) % dataBytes.length;
      const bitIndex = (row + col) % 8;
      const bit = (dataBytes[byteIndex] >> bitIndex) & 1;
      if (bit) {
        const x = padding * 2 + col * moduleSize;
        const y = padding * 2 + row * moduleSize;
        ctx.fillRect(x, y, moduleSize - 1, moduleSize - 1);
      }
    }
  }

  // Timing patterns
  ctx.fillStyle = "#1e2a4a";
  for (let i = 0; i < moduleCount; i++) {
    if (i % 2 === 0) {
      const x = padding * 2 + i * moduleSize;
      const y = padding * 2 + 6 * moduleSize;
      ctx.fillRect(x, y, moduleSize - 1, moduleSize - 1);
      ctx.fillRect(padding * 2 + 6 * moduleSize, padding * 2 + i * moduleSize, moduleSize - 1, moduleSize - 1);
    }
  }
}

function drawFinder(ctx: CanvasRenderingContext2D, x: number, y: number, m: number) {
  // Outer square
  ctx.fillStyle = "#1e2a4a";
  ctx.fillRect(x, y, m * 7, m * 7);
  // Inner white
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + m, y + m, m * 5, m * 5);
  // Center dot
  ctx.fillStyle = "#1e2a4a";
  ctx.fillRect(x + m * 2, y + m * 2, m * 3, m * 3);
}

interface QRDisplayProps {
  student: Student;
  onClose: () => void;
}

export default function QRDisplay({ student, onClose }: QRDisplayProps) {
  const { actor } = useActor();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [token, setToken] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateToken = useCallback(async () => {
    if (!actor) return;
    setIsGenerating(true);
    try {
      const newToken = await actor.generateQrToken(student.id);
      setToken(newToken);
      setTimeLeft(30);
    } catch (err) {
      toast.error("Failed to generate QR token");
    } finally {
      setIsGenerating(false);
    }
  }, [actor, student.id]);

  // Draw QR when token changes
  useEffect(() => {
    if (token && canvasRef.current) {
      drawQRToCanvas(canvasRef.current, token);
    }
  }, [token]);

  // Auto-generate on mount
  useEffect(() => {
    generateToken();
  }, [generateToken]);

  // Countdown timer
  useEffect(() => {
    if (!token) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          generateToken();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [token, generateToken]);

  const progress = (timeLeft / 30) * 100;
  const circumference = 2 * Math.PI * 44;
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  const isUrgent = timeLeft <= 8;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "oklch(0.08 0.04 260 / 0.85)", backdropFilter: "blur(8px)" }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-sm rounded-2xl overflow-hidden"
          style={{
            background: "oklch(1 0 0)",
            boxShadow: "0 32px 80px oklch(0.08 0.04 260 / 0.5)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className="px-5 py-4 flex items-center justify-between"
            style={{ background: "oklch(0.26 0.09 255)", borderBottom: "1px solid oklch(0.32 0.08 255)" }}
          >
            <h2
              className="text-base font-semibold"
              style={{ color: "oklch(0.97 0.01 240)", fontFamily: "Bricolage Grotesque, system-ui, sans-serif" }}
            >
              Gate Pass QR Code
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: "oklch(0.70 0.04 240)" }}
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-6">
            {/* Student info */}
            <div
              className="rounded-xl p-3 mb-5 flex items-center gap-3"
              style={{ background: "oklch(0.96 0.01 240)", border: "1px solid oklch(0.90 0.02 240)" }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "oklch(0.28 0.09 255 / 0.1)" }}
              >
                <User size={18} style={{ color: "oklch(0.28 0.09 255)" }} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: "oklch(0.18 0.04 260)" }}>
                  {student.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Hash size={11} style={{ color: "oklch(0.52 0.03 250)" }} />
                  <span className="text-xs font-mono" style={{ color: "oklch(0.52 0.03 250)" }}>
                    {student.rollNumber}
                  </span>
                  <GraduationCap size={11} style={{ color: "oklch(0.52 0.03 250)" }} />
                  <span className="text-xs" style={{ color: "oklch(0.52 0.03 250)" }}>
                    {student.department}
                  </span>
                </div>
              </div>
            </div>

            {/* QR Code with timer ring */}
            <div className="flex flex-col items-center">
              <div className="relative">
                {/* Timer ring */}
                 <svg
                   width="220"
                   height="220"
                   className="absolute inset-0"
                   style={{ transform: "rotate(-90deg)" }}
                   aria-hidden="true"
                 >
                  <circle
                    cx="110"
                    cy="110"
                    r="104"
                    fill="none"
                    stroke="oklch(0.90 0.02 240)"
                    strokeWidth="4"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="104"
                    fill="none"
                    stroke={isUrgent ? "oklch(0.58 0.22 28)" : "oklch(0.28 0.09 255)"}
                    strokeWidth="4"
                    strokeDasharray={`${2 * Math.PI * 104}`}
                    strokeDashoffset={`${(2 * Math.PI * 104) - (progress / 100) * (2 * Math.PI * 104)}`}
                    strokeLinecap="round"
                    style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
                  />
                </svg>

                {/* QR Canvas */}
                <div
                  className="w-[220px] h-[220px] flex items-center justify-center relative"
                >
                  <div
                    className="rounded-xl overflow-hidden"
                    style={{
                      padding: "10px",
                      background: "white",
                      boxShadow: "0 4px 20px oklch(0.18 0.04 260 / 0.12)",
                    }}
                  >
                    {isGenerating ? (
                      <div
                        className="w-[160px] h-[160px] flex items-center justify-center"
                        style={{ background: "oklch(0.96 0.01 240)" }}
                      >
                        <RefreshCw
                          size={32}
                          className="animate-spin"
                          style={{ color: "oklch(0.28 0.09 255)" }}
                        />
                      </div>
                    ) : (
                      <canvas
                        ref={canvasRef}
                        width={160}
                        height={160}
                        style={{ display: "block" }}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Timer display */}
              <div className="mt-4 flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: isUrgent ? "oklch(0.58 0.22 28)" : "oklch(0.54 0.16 142)",
                    animation: isUrgent ? "pulse 1s infinite" : "none",
                  }}
                />
                <span
                  className="text-sm font-mono font-semibold"
                  style={{ color: isUrgent ? "oklch(0.58 0.22 28)" : "oklch(0.18 0.04 260)" }}
                >
                  {timeLeft}s
                </span>
                <span className="text-xs" style={{ color: "oklch(0.52 0.03 250)" }}>
                  until refresh
                </span>
              </div>

              {/* Progress bar */}
              <div
                className="w-full h-1 rounded-full mt-2 overflow-hidden"
                style={{ background: "oklch(0.90 0.02 240)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    width: `${progress}%`,
                    background: isUrgent ? "oklch(0.58 0.22 28)" : "oklch(0.28 0.09 255)",
                    transition: "width 1s linear, background 0.3s",
                  }}
                />
              </div>
            </div>

            {/* Manual refresh */}
            <Button
              onClick={generateToken}
              disabled={isGenerating}
              variant="outline"
              className="w-full mt-5 h-10"
              style={{ borderColor: "oklch(0.88 0.02 240)", color: "oklch(0.28 0.09 255)" }}
            >
              {isGenerating ? (
                <RefreshCw size={14} className="mr-2 animate-spin" />
              ) : (
                <RefreshCw size={14} className="mr-2" />
              )}
              Regenerate QR
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

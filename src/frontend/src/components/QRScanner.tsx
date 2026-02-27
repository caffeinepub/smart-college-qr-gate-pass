import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Camera, CameraOff, RefreshCw, CheckCircle2, XCircle, SwitchCamera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQRScanner } from "../qr-code/useQRScanner";
import { useValidateQrToken } from "../hooks/useQueries";
import type { Student } from "../backend.d";

interface ScanResult {
  type: "success" | "denied";
  student?: Student;
  message: string;
}

interface QRScannerProps {
  watchmanId: string;
}

export default function QRScanner({ watchmanId }: QRScannerProps) {
  const scanner = useQRScanner({ facingMode: "environment" });
  const validateToken = useValidateQrToken();
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const lastProcessedToken = useRef<string>("");
  const resultTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProcessingRef = useRef(false);

  const processToken = useCallback(
    async (token: string) => {
      if (token === lastProcessedToken.current || isProcessingRef.current) return;
      lastProcessedToken.current = token;
      isProcessingRef.current = true;

      try {
        const student = await validateToken.mutateAsync({ watchmanId, token });
        setScanResult({
          type: "success",
          student,
          message: "Access Granted",
        });
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : "Token expired or invalid";
        setScanResult({
          type: "denied",
          message: "Access Denied",
        });
        console.error("QR validation error:", errorMessage);
      } finally {
        // Auto-dismiss after 3 seconds
        if (resultTimeoutRef.current) clearTimeout(resultTimeoutRef.current);
        resultTimeoutRef.current = setTimeout(() => {
          setScanResult(null);
          lastProcessedToken.current = "";
          isProcessingRef.current = false;
        }, 3000);
      }
    },
    [watchmanId, validateToken]
  );

  // Watch for new QR results
  useEffect(() => {
    if (scanner.qrResults.length > 0) {
      const latest = scanner.qrResults[0];
      processToken(latest.data);
    }
  }, [scanner.qrResults, processToken]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (resultTimeoutRef.current) clearTimeout(resultTimeoutRef.current);
      scanner.stopScanning();
    };
  }, [scanner.stopScanning]);

  const handleToggle = async () => {
    if (scanner.isScanning) {
      await scanner.stopScanning();
      setScanResult(null);
      lastProcessedToken.current = "";
      isProcessingRef.current = false;
    } else {
      await scanner.startScanning();
    }
  };

  return (
    <div className="relative">
      {/* Camera viewfinder */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          background: "oklch(0.10 0.04 260)",
          border: scanner.isScanning
            ? "2px solid oklch(0.28 0.09 255 / 0.5)"
            : "2px solid oklch(0.22 0.06 258)",
          boxShadow: scanner.isScanning
            ? "0 0 0 4px oklch(0.28 0.09 255 / 0.1)"
            : "none",
          aspectRatio: "4/3",
          minHeight: "280px",
        }}
      >
        {/* Video element */}
        <video
          ref={scanner.videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          autoPlay
          style={{ display: scanner.isActive ? "block" : "none" }}
        />

        {/* Hidden canvas for scanning */}
        <canvas
          ref={scanner.canvasRef}
          style={{ display: "none", position: "absolute", visibility: "hidden" }}
        />

        {/* Overlay when not scanning */}
        {!scanner.isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: "oklch(0.20 0.06 258)" }}
            >
              <Camera size={32} style={{ color: "oklch(0.55 0.04 255)" }} />
            </div>
            <p className="text-sm font-medium" style={{ color: "oklch(0.65 0.04 255)" }}>
              Camera inactive
            </p>
            <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.03 255)" }}>
              Press start to begin scanning
            </p>
          </div>
        )}

        {/* Scanning overlay - corner markers */}
        {scanner.isScanning && !scanResult && (
          <div className="absolute inset-0 pointer-events-none">
            {/* Corner markers */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-52 h-52">
                {/* Top-left */}
                <div
                  className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2"
                  style={{ borderColor: "oklch(0.72 0.17 55)" }}
                />
                {/* Top-right */}
                <div
                  className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2"
                  style={{ borderColor: "oklch(0.72 0.17 55)" }}
                />
                {/* Bottom-left */}
                <div
                  className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2"
                  style={{ borderColor: "oklch(0.72 0.17 55)" }}
                />
                {/* Bottom-right */}
                <div
                  className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2"
                  style={{ borderColor: "oklch(0.72 0.17 55)" }}
                />

                {/* Scan line */}
                <div
                  className="absolute left-0 right-0 h-0.5 animate-scan-line"
                  style={{
                    background: "linear-gradient(90deg, transparent, oklch(0.72 0.17 55), transparent)",
                    top: "0",
                  }}
                />
              </div>
            </div>

            {/* Status badge */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2">
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  background: "oklch(0.12 0.04 260 / 0.85)",
                  color: "oklch(0.72 0.17 55)",
                  border: "1px solid oklch(0.72 0.17 55 / 0.3)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{
                    background: "oklch(0.72 0.17 55)",
                    animation: "pulse 1.5s infinite",
                  }}
                />
                Scanning...
              </div>
            </div>
          </div>
        )}

        {/* Error overlay */}
        {scanner.error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-3"
              style={{ background: "oklch(0.58 0.22 28 / 0.15)" }}
            >
              <CameraOff size={32} style={{ color: "oklch(0.68 0.22 28)" }} />
            </div>
            <p className="text-sm font-medium mb-1" style={{ color: "oklch(0.68 0.22 28)" }}>
              Camera Error
            </p>
            <p className="text-xs mb-4 text-center px-8" style={{ color: "oklch(0.55 0.03 255)" }}>
              {scanner.error.message}
            </p>
            <Button
              size="sm"
              onClick={() => scanner.retry()}
              style={{ background: "oklch(0.72 0.17 55)", color: "oklch(0.12 0 0)" }}
            >
              <RefreshCw size={13} className="mr-1.5" />
              Retry
            </Button>
          </div>
        )}

        {/* Result overlay */}
        <AnimatePresence>
          {scanResult && (
            <motion.div
              key="result-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 flex flex-col items-center justify-center p-6"
              style={{
                background:
                  scanResult.type === "success"
                    ? "oklch(0.35 0.12 142 / 0.92)"
                    : "oklch(0.35 0.15 28 / 0.92)",
                backdropFilter: "blur(4px)",
              }}
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
              >
                {scanResult.type === "success" ? (
                  <CheckCircle2 size={64} style={{ color: "oklch(0.90 0.12 142)" }} />
                ) : (
                  <XCircle size={64} style={{ color: "oklch(0.88 0.15 28)" }} />
                )}
              </motion.div>

              <motion.p
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-2xl font-bold mt-3 mb-2"
                style={{
                  color: "oklch(0.98 0 0)",
                  fontFamily: "Bricolage Grotesque, system-ui, sans-serif",
                }}
              >
                {scanResult.message}
              </motion.p>

              {scanResult.type === "success" && scanResult.student && (
                <motion.div
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="text-center"
                >
                  <div
                    className="w-14 h-14 rounded-full mx-auto mb-2 overflow-hidden flex items-center justify-center text-xl font-bold"
                    style={{
                      background: "oklch(0.45 0.14 142)",
                      color: "oklch(0.98 0 0)",
                    }}
                  >
                    {scanResult.student.photoUrl ? (
                      <img
                        src={scanResult.student.photoUrl}
                        alt={scanResult.student.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      scanResult.student.name.charAt(0).toUpperCase()
                    )}
                  </div>
                  <p className="text-sm font-semibold" style={{ color: "oklch(0.97 0.01 142)" }}>
                    {scanResult.student.name}
                  </p>
                  <p className="text-xs mt-0.5 font-mono" style={{ color: "oklch(0.82 0.06 142)" }}>
                    {scanResult.student.rollNumber}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "oklch(0.82 0.06 142)" }}>
                    {scanResult.student.department}
                  </p>
                </motion.div>
              )}

              {scanResult.type === "denied" && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-sm mt-2"
                  style={{ color: "oklch(0.88 0.10 28)" }}
                >
                  Invalid or expired QR code
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <Button
          onClick={handleToggle}
          disabled={scanner.isLoading || !scanner.isReady}
          className="flex-1 h-11"
          style={
            scanner.isScanning
              ? {
                  background: "oklch(0.58 0.22 28)",
                  color: "oklch(0.98 0 0)",
                  border: "none",
                }
              : {
                  background: "oklch(0.28 0.09 255)",
                  color: "oklch(0.98 0 0)",
                  border: "none",
                }
          }
        >
          {scanner.isLoading ? (
            <>
              <RefreshCw size={15} className="mr-2 animate-spin" />
              Initializing...
            </>
          ) : scanner.isScanning ? (
            <>
              <CameraOff size={15} className="mr-2" />
              Stop Scanning
            </>
          ) : (
            <>
              <Camera size={15} className="mr-2" />
              Start Scanning
            </>
          )}
        </Button>

        {scanner.isScanning && (
          <Button
            onClick={() => scanner.switchCamera()}
            size="sm"
            variant="outline"
            className="h-11 w-11 p-0"
            title="Switch camera"
          >
            <SwitchCamera size={16} />
          </Button>
        )}
      </div>

      {/* Info */}
      {!scanner.isReady && !scanner.error && (
        <p className="text-xs text-center mt-2" style={{ color: "oklch(0.52 0.03 250)" }}>
          Loading QR scanner library...
        </p>
      )}
    </div>
  );
}

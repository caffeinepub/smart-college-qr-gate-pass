import { motion } from "motion/react";
import {
  Shield,
  Users,
  Eye,
  Activity,
  LogOut,
  GraduationCap,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useStudents } from "../hooks/useQueries";
import { useWatchmen } from "../hooks/useQueries";
import { useActivityLogs } from "../hooks/useQueries";
import type { UserProfile } from "../backend.d";
import StudentsTab from "../components/StudentsTab";
import WatchmenTab from "../components/WatchmenTab";
import ActivityLogsTab from "../components/ActivityLogsTab";

interface AdminDashboardProps {
  profile: UserProfile;
}

export default function AdminDashboard({ profile }: AdminDashboardProps) {
  const { clear } = useInternetIdentity();
  const { data: students = [] } = useStudents();
  const { data: watchmen = [] } = useWatchmen();
  const { data: logs = [] } = useActivityLogs();

  const activeStudents = students.filter((s) => s.isActive).length;
  const todayLogs = logs.filter((l) => {
    const ms = Number(l.timestamp / BigInt(1_000_000));
    const logDate = new Date(ms);
    const today = new Date();
    return logDate.toDateString() === today.toDateString();
  }).length;
  const grantedToday = logs.filter((l) => {
    const ms = Number(l.timestamp / BigInt(1_000_000));
    const logDate = new Date(ms);
    const today = new Date();
    return logDate.toDateString() === today.toDateString() && l.result === "Granted";
  }).length;

  return (
    <div
      className="min-h-screen"
      style={{ background: "oklch(0.97 0.008 240)" }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-40"
        style={{
          background: "oklch(0.22 0.08 258)",
          borderBottom: "1px solid oklch(0.28 0.07 258)",
          boxShadow: "0 2px 16px oklch(0.10 0.04 260 / 0.3)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: "oklch(0.72 0.17 55 / 0.15)" }}
            >
              <Shield size={18} style={{ color: "oklch(0.72 0.17 55)" }} />
            </div>
            <div>
              <h1
                className="text-base font-bold leading-none"
                style={{
                  color: "oklch(0.97 0.01 240)",
                  fontFamily: "Bricolage Grotesque, system-ui, sans-serif",
                }}
              >
                Smart College Gate Pass
              </h1>
              <p className="text-xs mt-0.5" style={{ color: "oklch(0.65 0.04 255)" }}>
                Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ background: "oklch(0.72 0.17 55 / 0.2)", color: "oklch(0.72 0.17 55)" }}
              >
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium" style={{ color: "oklch(0.88 0.02 240)" }}>
                {profile.name}
              </span>
            </div>
            <Button
              onClick={() => clear()}
              size="sm"
              variant="ghost"
              className="h-8 gap-2 text-xs"
              style={{ color: "oklch(0.65 0.04 255)" }}
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Stats cards */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6"
        >
          {[
            {
              label: "Total Students",
              value: students.length,
              icon: GraduationCap,
              color: "oklch(0.28 0.09 255)",
              bg: "oklch(0.28 0.09 255 / 0.08)",
            },
            {
              label: "Active Students",
              value: activeStudents,
              icon: Users,
              color: "oklch(0.54 0.16 142)",
              bg: "oklch(0.54 0.16 142 / 0.08)",
            },
            {
              label: "Watchmen",
              value: watchmen.length,
              icon: Eye,
              color: "oklch(0.72 0.17 55)",
              bg: "oklch(0.72 0.17 55 / 0.08)",
            },
            {
              label: "Today's Scans",
              value: todayLogs,
              icon: Activity,
              color: "oklch(0.50 0.18 262)",
              bg: "oklch(0.50 0.18 262 / 0.08)",
              sub: `${grantedToday} granted`,
            },
          ].map(({ label, value, icon: Icon, color, bg, sub }) => (
            <motion.div
              key={label}
              whileHover={{ scale: 1.01 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="rounded-xl p-4"
              style={{
                background: "oklch(1 0 0)",
                border: "1px solid oklch(0.90 0.02 240)",
                boxShadow: "0 1px 3px oklch(0.18 0.04 260 / 0.06)",
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: bg }}
                >
                  <Icon size={16} style={{ color }} />
                </div>
              </div>
              <p
                className="text-2xl font-bold"
                style={{ color: "oklch(0.18 0.04 260)", fontFamily: "Bricolage Grotesque, system-ui, sans-serif" }}
              >
                {value}
              </p>
              <p className="text-xs mt-0.5" style={{ color: "oklch(0.52 0.03 250)" }}>
                {label}
              </p>
              {sub && (
                <p className="text-xs mt-1" style={{ color }}>
                  {sub}
                </p>
              )}
            </motion.div>
          ))}
        </motion.div>

        {/* Main content tabs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="rounded-2xl overflow-hidden"
          style={{
            background: "oklch(1 0 0)",
            border: "1px solid oklch(0.90 0.02 240)",
            boxShadow: "0 1px 3px oklch(0.18 0.04 260 / 0.06)",
          }}
        >
          <Tabs defaultValue="students">
            <div
              className="px-5 pt-4 border-b"
              style={{ borderColor: "oklch(0.91 0.015 240)" }}
            >
              <TabsList className="h-9 gap-1 p-1 rounded-lg" style={{ background: "oklch(0.95 0.01 240)" }}>
                <TabsTrigger
                  value="students"
                  className="text-sm h-7 px-4 rounded-md data-[state=active]:shadow-none"
                  style={
                    {
                      "--tw-shadow": "none",
                    } as React.CSSProperties
                  }
                >
                  <GraduationCap size={13} className="mr-1.5" />
                  Students
                </TabsTrigger>
                <TabsTrigger
                  value="watchmen"
                  className="text-sm h-7 px-4 rounded-md"
                >
                  <Eye size={13} className="mr-1.5" />
                  Watchmen
                </TabsTrigger>
                <TabsTrigger
                  value="logs"
                  className="text-sm h-7 px-4 rounded-md"
                >
                  <Activity size={13} className="mr-1.5" />
                  Activity Logs
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-5">
              <TabsContent value="students" className="mt-0">
                <StudentsTab />
              </TabsContent>
              <TabsContent value="watchmen" className="mt-0">
                <WatchmenTab />
              </TabsContent>
              <TabsContent value="logs" className="mt-0">
                <ActivityLogsTab />
              </TabsContent>
            </div>
          </Tabs>
        </motion.div>

        {/* Footer */}
        <p className="text-xs text-center mt-6" style={{ color: "oklch(0.60 0.03 240)" }}>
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

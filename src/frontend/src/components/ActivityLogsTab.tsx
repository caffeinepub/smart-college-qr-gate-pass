import { useState, useMemo } from "react";
import { Download, Loader2, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useActivityLogs, useStudents, useExportCsvLogs } from "../hooks/useQueries";

interface ActivityLogsTabProps {
  filterWatchmanId?: string;
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  const date = new Date(ms);
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function ActivityLogsTab({ filterWatchmanId }: ActivityLogsTabProps) {
  const { data: logs = [], isLoading, refetch, isFetching } = useActivityLogs();
  const { data: students = [] } = useStudents();
  const exportCsv = useExportCsvLogs();

  const studentMap = useMemo(
    () => new Map(students.map((s) => [s.id, s])),
    [students]
  );

  const filteredLogs = useMemo(() => {
    const sorted = [...logs].sort((a, b) => {
      const diff = b.timestamp - a.timestamp;
      return diff > 0n ? 1 : diff < 0n ? -1 : 0;
    });
    if (filterWatchmanId) {
      return sorted.filter((l) => l.watchmanId === filterWatchmanId);
    }
    return sorted;
  }, [logs, filterWatchmanId]);

  async function handleExportCsv() {
    try {
      const csv = await exportCsv.mutateAsync();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `gate-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("CSV exported successfully");
    } catch {
      toast.error("Failed to export logs");
    }
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm" style={{ color: "oklch(0.52 0.03 250)" }}>
            {filteredLogs.length} {filterWatchmanId ? "entries" : "total entries"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-9 gap-2"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw size={13} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </Button>
          {!filterWatchmanId && (
            <Button
              size="sm"
              className="h-9 gap-2"
              onClick={handleExportCsv}
              disabled={exportCsv.isPending}
              style={{
                background: "oklch(0.54 0.16 142)",
                color: "oklch(0.98 0 0)",
                border: "none",
              }}
            >
              {exportCsv.isPending ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <Download size={13} />
              )}
              Export CSV
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ border: "1px solid oklch(0.88 0.02 240)" }}
      >
        <Table>
          <TableHeader>
            <TableRow style={{ background: "oklch(0.96 0.01 240)" }}>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Time
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Student
              </TableHead>
              {!filterWatchmanId && (
                <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                  Watchman ID
                </TableHead>
              )}
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Result
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              ["sk1", "sk2", "sk3", "sk4", "sk5"].map((skId) => (
                <TableRow key={`skel-${skId}`}>
                  {["a", "b", "c", "d"].map((col) => (
                    <TableCell key={`skel-${skId}-${col}`}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : filteredLogs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={filterWatchmanId ? 3 : 4} className="text-center py-10">
                  <p className="text-sm" style={{ color: "oklch(0.52 0.03 250)" }}>
                    No activity logs yet
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filteredLogs.map((log, idx) => {
                const student = studentMap.get(log.studentId);
                const isGranted = log.result === "Granted";
                return (
                  <motion.tr
                    key={`${log.studentId}-${log.timestamp.toString()}-${idx}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(idx * 0.02, 0.3) }}
                    className="border-b hover:bg-muted/20 transition-colors"
                    style={{ borderColor: "oklch(0.91 0.015 240)" }}
                  >
                    <TableCell>
                      <span className="text-xs font-mono" style={{ color: "oklch(0.42 0.03 250)" }}>
                        {formatTimestamp(log.timestamp)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm font-medium" style={{ color: "oklch(0.18 0.04 260)" }}>
                          {student?.name ?? "Unknown Student"}
                        </p>
                        {student && (
                          <p className="text-xs font-mono" style={{ color: "oklch(0.52 0.03 250)" }}>
                            {student.rollNumber}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    {!filterWatchmanId && (
                      <TableCell>
                        <span
                          className="text-xs font-mono px-2 py-0.5 rounded"
                          style={{
                            background: "oklch(0.94 0.01 240)",
                            color: "oklch(0.42 0.03 250)",
                          }}
                        >
                          {log.watchmanId.slice(0, 8)}...
                        </span>
                      </TableCell>
                    )}
                    <TableCell>
                      <Badge
                        className="text-xs font-semibold"
                        style={
                          isGranted
                            ? {
                                background: "oklch(0.54 0.16 142 / 0.12)",
                                color: "oklch(0.38 0.13 142)",
                                border: "1px solid oklch(0.54 0.16 142 / 0.35)",
                              }
                            : {
                                background: "oklch(0.58 0.22 28 / 0.12)",
                                color: "oklch(0.44 0.18 28)",
                                border: "1px solid oklch(0.58 0.22 28 / 0.35)",
                              }
                        }
                      >
                        {isGranted ? "✓ Granted" : "✗ Denied"}
                      </Badge>
                    </TableCell>
                  </motion.tr>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

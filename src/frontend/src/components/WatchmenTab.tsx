import { useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, Search } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  useWatchmen,
  useAddWatchman,
  useEditWatchman,
  useDeleteWatchman,
} from "../hooks/useQueries";
import type { Watchman } from "../backend.d";

const emptyWatchman = (): Watchman => ({
  id: crypto.randomUUID(),
  name: "",
  username: "",
  password: "",
});

export default function WatchmenTab() {
  const { data: watchmen = [], isLoading } = useWatchmen();
  const addWatchman = useAddWatchman();
  const editWatchman = useEditWatchman();
  const deleteWatchman = useDeleteWatchman();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWatchman, setEditingWatchman] = useState<Watchman | null>(null);
  const [formData, setFormData] = useState<Watchman>(emptyWatchman());
  const [showPassword, setShowPassword] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = watchmen.filter(
    (w) =>
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.username.toLowerCase().includes(search.toLowerCase())
  );

  function openAdd() {
    setEditingWatchman(null);
    setFormData(emptyWatchman());
    setShowPassword(false);
    setDialogOpen(true);
  }

  function openEdit(watchman: Watchman) {
    setEditingWatchman(watchman);
    setFormData({ ...watchman });
    setShowPassword(false);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.username.trim()) {
      toast.error("Name and username are required");
      return;
    }
    if (!editingWatchman && !formData.password.trim()) {
      toast.error("Password is required");
      return;
    }
    try {
      if (editingWatchman) {
        await editWatchman.mutateAsync(formData);
        toast.success("Watchman updated successfully");
      } else {
        await addWatchman.mutateAsync(formData);
        toast.success("Watchman added successfully");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save watchman");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteWatchman.mutateAsync(id);
      toast.success("Watchman removed");
    } catch {
      toast.error("Failed to delete watchman");
    } finally {
      setDeleteId(null);
    }
  }

  const isSaving = addWatchman.isPending || editWatchman.isPending;

  return (
    <div>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="relative flex-1 max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: "oklch(0.52 0.03 250)" }}
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search watchmen..."
            className="pl-9 h-9 text-sm"
          />
        </div>
        <Button
          onClick={openAdd}
          size="sm"
          className="h-9 gap-2"
          style={{
            background: "oklch(0.28 0.09 255)",
            color: "oklch(0.98 0 0)",
            border: "none",
          }}
        >
          <Plus size={14} />
          Add Watchman
        </Button>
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
                Name
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Username
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Watchman ID
              </TableHead>
              <TableHead className="text-right font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              ["sk1", "sk2", "sk3"].map((skId) => (
                <TableRow key={`skel-${skId}`}>
                  {["a", "b", "c", "d"].map((col) => (
                    <TableCell key={`skel-${skId}-${col}`}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-10">
                  <p className="text-sm" style={{ color: "oklch(0.52 0.03 250)" }}>
                    {search ? "No watchmen match your search" : "No watchmen added yet"}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((watchman, idx) => (
                <motion.tr
                  key={watchman.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b hover:bg-muted/30 transition-colors"
                  style={{ borderColor: "oklch(0.91 0.015 240)" }}
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                        style={{
                          background: "oklch(0.72 0.17 55 / 0.12)",
                          color: "oklch(0.50 0.14 55)",
                        }}
                      >
                        {watchman.name.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium" style={{ color: "oklch(0.18 0.04 260)" }}>
                        {watchman.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-mono" style={{ color: "oklch(0.42 0.05 255)" }}>
                      {watchman.username}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className="text-xs font-mono px-2 py-0.5 rounded"
                      style={{
                        background: "oklch(0.94 0.01 240)",
                        color: "oklch(0.42 0.03 250)",
                      }}
                    >
                      {watchman.id.slice(0, 8)}...
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => openEdit(watchman)}
                        title="Edit watchman"
                      >
                        <Pencil size={14} style={{ color: "oklch(0.52 0.03 250)" }} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => setDeleteId(watchman.id)}
                        title="Delete watchman"
                      >
                        <Trash2 size={14} style={{ color: "oklch(0.58 0.22 28)" }} />
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "Bricolage Grotesque, system-ui, sans-serif" }}>
              {editingWatchman ? "Edit Watchman" : "Add New Watchman"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="watchman-name" className="text-sm font-medium">
                  Full Name <span style={{ color: "oklch(0.58 0.22 28)" }}>*</span>
                </Label>
                <Input
                  id="watchman-name"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Rajan Singh"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="watchman-username" className="text-sm font-medium">
                  Username <span style={{ color: "oklch(0.58 0.22 28)" }}>*</span>
                </Label>
                <Input
                  id="watchman-username"
                  value={formData.username}
                  onChange={(e) => setFormData((p) => ({ ...p, username: e.target.value }))}
                  placeholder="e.g. watchman01"
                  autoComplete="off"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="watchman-password" className="text-sm font-medium">
                  Password{" "}
                  {!editingWatchman && (
                    <span style={{ color: "oklch(0.58 0.22 28)" }}>*</span>
                  )}
                  {editingWatchman && (
                    <span className="text-xs font-normal" style={{ color: "oklch(0.52 0.03 250)" }}>
                      {" "}(leave blank to keep current)
                    </span>
                  )}
                </Label>
                <div className="relative">
                  <Input
                    id="watchman-password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => setFormData((p) => ({ ...p, password: e.target.value }))}
                    placeholder="Enter password"
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    onClick={() => setShowPassword((v) => !v)}
                    style={{ color: "oklch(0.52 0.03 250)" }}
                  >
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
            </div>
            <DialogFooter className="mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                style={{
                  background: "oklch(0.28 0.09 255)",
                  color: "oklch(0.98 0 0)",
                  border: "none",
                }}
              >
                {isSaving && <Loader2 size={14} className="mr-2 animate-spin" />}
                {editingWatchman ? "Save Changes" : "Add Watchman"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Watchman</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the watchman account. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              style={{ background: "oklch(0.58 0.22 28)", color: "white" }}
            >
              {deleteWatchman.isPending && <Loader2 size={14} className="mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

import { useState } from "react";
import { Plus, Pencil, Trash2, QrCode, Search, Loader2 } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  useStudents,
  useAddStudent,
  useEditStudent,
  useDeleteStudent,
} from "../hooks/useQueries";
import type { Student } from "../backend.d";
import QRDisplay from "./QRDisplay";

const emptyStudent = (): Student => ({
  id: crypto.randomUUID(),
  name: "",
  rollNumber: "",
  department: "",
  photoUrl: "",
  isActive: true,
});

export default function StudentsTab() {
  const { data: students = [], isLoading } = useStudents();
  const addStudent = useAddStudent();
  const editStudent = useEditStudent();
  const deleteStudent = useDeleteStudent();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<Student>(emptyStudent());
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [qrStudent, setQrStudent] = useState<Student | null>(null);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase())
  );

  function openAdd() {
    setEditingStudent(null);
    setFormData(emptyStudent());
    setDialogOpen(true);
  }

  function openEdit(student: Student) {
    setEditingStudent(student);
    setFormData({ ...student });
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.rollNumber.trim() || !formData.department.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    try {
      if (editingStudent) {
        await editStudent.mutateAsync(formData);
        toast.success("Student updated successfully");
      } else {
        await addStudent.mutateAsync(formData);
        toast.success("Student added successfully");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save student");
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteStudent.mutateAsync(id);
      toast.success("Student removed");
    } catch {
      toast.error("Failed to delete student");
    } finally {
      setDeleteId(null);
    }
  }

  const isSaving = addStudent.isPending || editStudent.isPending;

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
            placeholder="Search students..."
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
          Add Student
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
                Student
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Roll No.
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Department
              </TableHead>
              <TableHead className="font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Status
              </TableHead>
              <TableHead className="text-right font-semibold text-xs uppercase tracking-wide" style={{ color: "oklch(0.52 0.03 250)" }}>
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              ["sk1", "sk2", "sk3", "sk4"].map((skId) => (
                <TableRow key={`skeleton-row-${skId}`}>
                  {["n", "r", "d", "s", "a"].map((col) => (
                    <TableCell key={`skeleton-${skId}-${col}`}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10">
                  <p className="text-sm" style={{ color: "oklch(0.52 0.03 250)" }}>
                    {search ? "No students match your search" : "No students added yet"}
                  </p>
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((student, idx) => (
                <motion.tr
                  key={student.id}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  className="border-b hover:bg-muted/30 transition-colors"
                  style={{ borderColor: "oklch(0.91 0.015 240)" }}
                >
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-lg overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold"
                        style={{
                          background: "oklch(0.28 0.09 255 / 0.1)",
                          color: "oklch(0.28 0.09 255)",
                        }}
                      >
                        {student.photoUrl ? (
                          <img
                            src={student.photoUrl}
                            alt={student.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          student.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <span className="text-sm font-medium" style={{ color: "oklch(0.18 0.04 260)" }}>
                        {student.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm font-mono" style={{ color: "oklch(0.42 0.05 255)" }}>
                      {student.rollNumber}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm" style={{ color: "oklch(0.42 0.03 250)" }}>
                      {student.department}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className="text-xs font-medium"
                      style={
                        student.isActive
                          ? {
                              background: "oklch(0.54 0.16 142 / 0.1)",
                              color: "oklch(0.40 0.14 142)",
                              border: "1px solid oklch(0.54 0.16 142 / 0.3)",
                            }
                          : {
                              background: "oklch(0.58 0.22 28 / 0.1)",
                              color: "oklch(0.45 0.18 28)",
                              border: "1px solid oklch(0.58 0.22 28 / 0.3)",
                            }
                      }
                    >
                      {student.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => setQrStudent(student)}
                        title="Generate QR"
                      >
                        <QrCode size={14} style={{ color: "oklch(0.28 0.09 255)" }} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => openEdit(student)}
                        title="Edit student"
                      >
                        <Pencil size={14} style={{ color: "oklch(0.52 0.03 250)" }} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => setDeleteId(student.id)}
                        title="Delete student"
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
              {editingStudent ? "Edit Student" : "Add New Student"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-2">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-sm font-medium">
                  Full Name <span style={{ color: "oklch(0.58 0.22 28)" }}>*</span>
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Arjun Kumar Sharma"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="rollNumber" className="text-sm font-medium">
                    Roll Number <span style={{ color: "oklch(0.58 0.22 28)" }}>*</span>
                  </Label>
                  <Input
                    id="rollNumber"
                    value={formData.rollNumber}
                    onChange={(e) => setFormData((p) => ({ ...p, rollNumber: e.target.value }))}
                    placeholder="e.g. CS2024001"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="department" className="text-sm font-medium">
                    Department <span style={{ color: "oklch(0.58 0.22 28)" }}>*</span>
                  </Label>
                  <Input
                    id="department"
                    value={formData.department}
                    onChange={(e) => setFormData((p) => ({ ...p, department: e.target.value }))}
                    placeholder="e.g. Computer Science"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="photoUrl" className="text-sm font-medium">
                  Photo URL <span className="text-xs" style={{ color: "oklch(0.52 0.03 250)" }}>(optional)</span>
                </Label>
                <Input
                  id="photoUrl"
                  value={formData.photoUrl}
                  onChange={(e) => setFormData((p) => ({ ...p, photoUrl: e.target.value }))}
                  placeholder="https://..."
                  type="url"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Active Status</Label>
                  <p className="text-xs mt-0.5" style={{ color: "oklch(0.52 0.03 250)" }}>
                    Allow this student to generate gate passes
                  </p>
                </div>
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(v) => setFormData((p) => ({ ...p, isActive: v }))}
                />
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
                {editingStudent ? "Save Changes" : "Add Student"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove the student and their QR access. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              style={{ background: "oklch(0.58 0.22 28)", color: "white" }}
            >
              {deleteStudent.isPending ? <Loader2 size={14} className="mr-2 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* QR Display Modal */}
      {qrStudent && (
        <QRDisplay student={qrStudent} onClose={() => setQrStudent(null)} />
      )}
    </div>
  );
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import type { Student, Watchman, ActivityLog, UserProfile } from "../backend.d";

// ── User Profile ─────────────────────────────────────────────
export function useCallerUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["callerUserProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerUserProfile"] });
    },
  });
}

// ── Students ─────────────────────────────────────────────────
export function useStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ["students"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error("No actor");
      return actor.addStudent(student);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

export function useEditStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error("No actor");
      return actor.editStudent(student);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteStudent(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
    },
  });
}

// ── Watchmen ─────────────────────────────────────────────────
export function useWatchmen() {
  const { actor, isFetching } = useActor();
  return useQuery<Watchman[]>({
    queryKey: ["watchmen"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWatchmen();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddWatchman() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (watchman: Watchman) => {
      if (!actor) throw new Error("No actor");
      return actor.addWatchman(watchman);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchmen"] });
    },
  });
}

export function useEditWatchman() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (watchman: Watchman) => {
      if (!actor) throw new Error("No actor");
      return actor.editWatchman(watchman);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchmen"] });
    },
  });
}

export function useDeleteWatchman() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteWatchman(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchmen"] });
    },
  });
}

// ── Activity Logs ─────────────────────────────────────────────
export function useActivityLogs() {
  const { actor, isFetching } = useActor();
  return useQuery<ActivityLog[]>({
    queryKey: ["activityLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActivityLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── QR Token ─────────────────────────────────────────────────
export function useGenerateQrToken() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async (studentId: string) => {
      if (!actor) throw new Error("No actor");
      return actor.generateQrToken(studentId);
    },
  });
}

export function useValidateQrToken() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async ({
      watchmanId,
      token,
    }: {
      watchmanId: string;
      token: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.validateQrToken(watchmanId, token);
    },
  });
}

// ── CSV Export ────────────────────────────────────────────────
export function useExportCsvLogs() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.exportCsvLogs();
    },
  });
}

export type JobLifecycleStatus = "draft" | "published" | "paused" | "closed";
export type ApplicationLifecycleStatus = "received" | "screening" | "interview" | "offer" | "hired" | "rejected" | "withdrawn";

export function initialJobLifecycle(status: JobLifecycleStatus, now: Date) {
  return {
    publishedAt: status === "published" ? now : null,
    closedAt: status === "closed" ? now : null,
  };
}

export function updatedJobLifecycle(status: JobLifecycleStatus, existingPublishedAt: Date | null, now: Date) {
  return {
    publishedAt: status === "published" ? existingPublishedAt ?? now : existingPublishedAt,
    closedAt: status === "closed" ? now : null,
  };
}

export function applicationStageForStatus(status: ApplicationLifecycleStatus) {
  const stageByStatus: Record<ApplicationLifecycleStatus, string> = {
    received: "Recebida",
    screening: "Triagem",
    interview: "Entrevista",
    offer: "Proposta",
    hired: "Contratação",
    rejected: "Encerrada",
    withdrawn: "Cancelada",
  };
  return stageByStatus[status];
}

export function applicationHistoryEntry(status: ApplicationLifecycleStatus, note: string) {
  const stage = applicationStageForStatus(status);
  return {
    status,
    stage,
    note: note.trim() || `Status atualizado para ${stage}.`,
  };
}

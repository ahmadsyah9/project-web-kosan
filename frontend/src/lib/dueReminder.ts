export type DueReminderStage = "H-7" | "H-1" | "H+1" | "H+7";

export function getDueReminderStage(jatuhTempo: string | Date): DueReminderStage | null {
  const due = new Date(jatuhTempo);
  const now = new Date();

  const dueDay = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((dueDay - today) / (24 * 60 * 60 * 1000));

  if (diffDays === 7) return "H-7";
  if (diffDays === 1) return "H-1";
  if (diffDays === -1) return "H+1";
  if (diffDays === -7) return "H+7";
  return null;
}

export function getDueReminderText(stage: DueReminderStage): string {
  if (stage === "H-7") return "Tagihan jatuh tempo dalam 7 hari";
  if (stage === "H-1") return "Tagihan jatuh tempo besok";
  if (stage === "H+1") return "Tagihan telah lewat 1 hari";
  return "Tagihan telah lewat 7 hari";
}

export function getDueReminderStatusKey(tagihanId: number, stage: DueReminderStage): string {
  return `${tagihanId}:${stage}`;
}

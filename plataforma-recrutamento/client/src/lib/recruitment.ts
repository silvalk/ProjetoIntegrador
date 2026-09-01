export const workplaceLabel = {
  remote: "Remoto",
  hybrid: "Híbrido",
  onsite: "Presencial",
} as const;

export const employmentLabel = {
  full_time: "Tempo integral",
  contract: "Pessoa jurídica",
  internship: "Estágio",
  freelance: "Freelance",
} as const;

export const jobStatusLabel = {
  draft: "Rascunho",
  published: "Ativa",
  paused: "Pausada",
  closed: "Encerrada",
} as const;

export const applicationStatusLabel = {
  received: "Recebida",
  screening: "Em triagem",
  interview: "Em entrevista",
  offer: "Proposta",
  hired: "Aprovado",
  rejected: "Não selecionado",
  withdrawn: "Cancelada",
} as const;

export const applicationStatusTone = {
  received: "amber",
  screening: "amber",
  interview: "blue",
  offer: "violet",
  hired: "emerald",
  rejected: "rose",
  withdrawn: "slate",
} as const;

export function formatDate(date: Date | string | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
}

export function relativeDate(date: Date | string | null | undefined) {
  if (!date) return "Recente";
  const days = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));
  if (days === 0) return "Hoje";
  if (days === 1) return "Há 1 dia";
  if (days < 7) return `Há ${days} dias`;
  if (days < 14) return "Há 1 semana";
  return `Há ${Math.floor(days / 7)} semanas`;
}

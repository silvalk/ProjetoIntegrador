export const rotulosModeloTrabalho = {
  remote: "Remoto",
  hybrid: "Híbrido",
  onsite: "Presencial",
} as const;

export const rotulosTipoContrato = {
  full_time: "Tempo integral",
  contract: "Pessoa jurídica",
  internship: "Estágio",
  freelance: "Freelance",
} as const;

export const rotulosStatusVaga = {
  draft: "Rascunho",
  published: "Ativa",
  paused: "Pausada",
  closed: "Encerrada",
} as const;

export const rotulosStatusCandidatura = {
  received: "Recebida",
  screening: "Em triagem",
  interview: "Em entrevista",
  offer: "Proposta",
  hired: "Aprovado",
  rejected: "Não selecionado",
  withdrawn: "Cancelada",
} as const;

export const coresStatusCandidatura = {
  received: "amber",
  screening: "amber",
  interview: "blue",
  offer: "violet",
  hired: "emerald",
  rejected: "rose",
  withdrawn: "slate",
} as const;

export function formatarData(dataReferencia: Date | string | null | undefined) {
  if (!dataReferencia) return "—";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(dataReferencia));
}

export function formatarDataRelativa(dataReferencia: Date | string | null | undefined) {
  if (!dataReferencia) return "Recente";
  const dias = Math.max(0, Math.floor((Date.now() - new Date(dataReferencia).getTime()) / 86_400_000));
  if (dias === 0) return "Hoje";
  if (dias === 1) return "Há 1 dia";
  if (dias < 7) return `Há ${dias} dias`;
  if (dias < 14) return "Há 1 semana";
  return `Há ${Math.floor(dias / 7)} semanas`;
}

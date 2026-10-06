import type { Candidate } from "@shared/types";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, GraduationCap, Mail, MapPin, Phone, Sparkles, UserRound } from "lucide-react";

const QUADRO = "rounded-2xl border border-black/[0.07] bg-white p-6 sm:p-7";

export function ResumoProfissional({ candidato }: { candidato: Candidate }) {
  const competencias = candidato.skills.split(",").map(competencia => competencia.trim()).filter(Boolean);
  return (
    <div className="grid gap-5">
      <section className={QUADRO}>
        <h2 className="flex items-center gap-2 text-base font-semibold"><UserRound className="h-4 w-4 text-[#E83F8F]" /> Sobre mim</h2>
        <p className="mt-4 whitespace-pre-line break-words text-sm leading-7 text-[#6e6873]">{candidato.presentation}</p>
        <div className="mt-6 border-t border-black/[0.06] pt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-[#E83F8F]" /> Competências</h3>
          <div className="mt-3 flex flex-wrap gap-2">{competencias.map((competencia, indice) => <Badge key={indice} variant="secondary" className="rounded-lg bg-[#f6f3f7] px-3 py-1.5 font-medium text-[#625669]">{competencia}</Badge>)}</div>
        </div>
      </section>
      <section className={QUADRO}>
        <h2 className="flex items-center gap-2 text-base font-semibold"><GraduationCap className="h-4 w-4 text-[#E83F8F]" /> Formação e repertório</h2>
        <div className="mt-4 grid gap-4 text-sm">
          <div><p className="text-xs font-medium text-[#958b9a]">Formação</p><p className="mt-1 whitespace-pre-line break-words leading-6 text-[#625a69]">{candidato.education || "Não informada"}</p></div>
          <div><p className="text-xs font-medium text-[#958b9a]">Cursos e certificações</p><p className="mt-1 whitespace-pre-line break-words leading-6 text-[#625a69]">{candidato.courses || "Não informados"}</p></div>
        </div>
      </section>
      <section className={QUADRO}>
        <h2 className="text-base font-semibold">Contato e links</h2>
        <div className="mt-4 grid gap-4 text-sm text-[#6e6873] sm:grid-cols-2">
          <a href={"mailto:" + candidato.email} className="flex min-w-0 items-center gap-2 hover:text-[#C62F73]"><Mail className="h-4 w-4 shrink-0 text-[#E83F8F]" /><span className="break-all">{candidato.email}</span></a>
          <a href={"tel:" + candidato.phone.replace(/[^\d+]/g, "")} className="flex items-center gap-2 hover:text-[#C62F73]"><Phone className="h-4 w-4 text-[#E83F8F]" />{candidato.phone}</a>
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-[#E83F8F]" />{candidato.city}, {candidato.state}</p>
          <p>Disponibilidade: <strong className="font-medium text-[#443c4c]">{candidato.availability}</strong></p>
          {candidato.linkedinUrl && <a href={candidato.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-[#a53270]">LinkedIn <ExternalLink className="h-3.5 w-3.5" /></a>}
          {candidato.portfolioUrl && <a href={candidato.portfolioUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-[#a53270]">Portfólio <ExternalLink className="h-3.5 w-3.5" /></a>}
        </div>
      </section>
    </div>
  );
}

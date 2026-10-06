import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatarDataRelativa, rotulosModeloTrabalho } from "@/lib/recruitment";
import { BriefcaseBusiness, ChevronRight, Clock3, MapPin } from "lucide-react";
import { Link } from "wouter";

type Job = {
  slug: string; title: string; department: string; location: string; workplaceType: keyof typeof rotulosModeloTrabalho; level: string; publishedAt: Date | string | null;
};

export function JobRow({ job: vaga }: { job: Job }) {
  return <Link href={`/vagas/${vaga.slug}`} className="job-row group grid gap-4 rounded-xl border border-black/[0.07] bg-white p-4 shadow-[0_2px_12px_rgba(34,32,36,0.025)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E83F8F]/25 hover:shadow-[0_12px_28px_rgba(34,32,36,0.07)] md:grid-cols-[1fr_auto] md:items-center md:px-5"><div className="flex min-w-0 items-start gap-3.5"><span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff0f1] text-[#e93748]"><BriefcaseBusiness className="h-5 w-5" /></span><div className="min-w-0"><h3 className="truncate text-[15px] font-semibold tracking-[-0.02em] text-[#222126]">{vaga.title}</h3><div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8a878e]"><span>{vaga.department}</span><span className="hidden sm:inline">•</span><span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{vaga.location}</span><span className="hidden sm:inline">•</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{formatarDataRelativa(vaga.publishedAt)}</span></div></div></div><div className="flex items-center gap-2 pl-[54px] md:pl-0"><Badge variant="secondary" className="rounded-md bg-[#f6f6f7] px-2 py-1 text-[11px] font-medium text-[#66636a]">{rotulosModeloTrabalho[vaga.workplaceType]}</Badge><Badge variant="secondary" className="rounded-md bg-[#fff1f3] px-2 py-1 text-[11px] font-medium text-[#d53d4c]">{vaga.level}</Badge><Button variant="outline" size="sm" className="ml-auto h-8 border-black/[0.1] px-3 text-xs font-semibold group-hover:border-[#E83F8F]/30">Candidatar-se <ChevronRight className="ml-1 h-3.5 w-3.5" /></Button></div></Link>;
}

import DashboardLayout from "@/components/DashboardLayout";
import { AdminAccessDenied, AdminPageHeader } from "@/components/AdminPageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { jobStatusLabel, workplaceLabel } from "@/lib/recruitment";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { BriefcaseBusiness, Edit3, Loader2, MapPin, Plus, Search, UsersRound } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "wouter";

type JobRecord = {
  id: number; title: string; department: string; location: string;
  workplaceType: "remote" | "hybrid" | "onsite";
  employmentType: "full_time" | "contract" | "internship" | "freelance";
  level: string; salaryRange: string | null; description: string; requirements: string;
  benefits: string | null; status: "draft" | "published" | "paused" | "closed"; applicationsCount: number;
};
type JobPayload = Omit<JobRecord, "id" | "applicationsCount" | "salaryRange" | "benefits"> & { salaryRange: string; benefits: string };
const emptyJob: JobPayload = { title: "", department: "", location: "", workplaceType: "hybrid", employmentType: "full_time", level: "", salaryRange: "", description: "", requirements: "", benefits: "", status: "draft" };

const statusTabs = [["all", "Todas"], ["published", "Ativas"], ["paused", "Pausadas"], ["closed", "Encerradas"], ["draft", "Rascunhos"]] as const;

export default function AdminJobs() {
  const { user, loading } = useAuth();
  const jobs = trpc.recruitment.admin.jobs.list.useQuery(undefined, { enabled: user?.role === "admin" });
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<JobRecord | null>(null);
  const [open, setOpen] = useState(false);

  if (!loading && user?.role !== "admin") return <AdminAccessDenied />;

  const filtered = (jobs.data ?? []).filter(job => (
    (!query || `${job.title} ${job.department} ${job.location}`.toLowerCase().includes(query.toLowerCase()))
    && (status === "all" || job.status === status)
  ));

  return <DashboardLayout>
    <AdminPageHeader
      eyebrow="Oportunidades"
      title="Gestão de vagas"
      description="Crie, publique, pause e encerre as posições do seu processo de recrutamento."
      action={<Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) setEditing(null); }}>
        <DialogTrigger asChild><Button onClick={() => setEditing(null)} className="h-10 bg-[#E83F8F] font-semibold text-white hover:bg-[#C62F73]"><Plus className="mr-2 h-4 w-4"/>Nova vaga</Button></DialogTrigger>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>{editing ? "Editar vaga" : "Nova vaga"}</DialogTitle><DialogDescription>Defina os detalhes da oportunidade e escolha quando ela estará disponível no site público.</DialogDescription></DialogHeader><JobForm job={editing} onDone={() => { setOpen(false); setEditing(null); jobs.refetch(); }}/></DialogContent>
      </Dialog>}
    />
    <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_2px_12px_rgba(32,30,34,0.02)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1">{statusTabs.map(([value, label]) => <button key={value} onClick={() => setStatus(value)} className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors ${status === value ? "bg-[#000000] text-white" : "text-[#77737b] hover:bg-[#f5f4f5]"}`}>{label}</button>)}</div>
        <div className="relative w-full sm:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#99959d]"/><Input value={query} onChange={event => setQuery(event.target.value)} className="h-10 border-black/[0.1] pl-9" placeholder="Buscar vagas..."/></div>
      </div>
      <div className="mt-5 overflow-x-auto"><table className="min-w-[880px] w-full text-left"><thead className="border-y border-black/[0.06] text-[11px] font-bold uppercase tracking-[0.09em] text-[#a09ca4]"><tr><th className="px-3 py-3">Vaga</th><th className="px-3 py-3">Departamento</th><th className="px-3 py-3">Localização</th><th className="px-3 py-3">Inscrições</th><th className="px-3 py-3">Status</th><th className="px-3 py-3 text-right">Ação</th></tr></thead><tbody>
        {jobs.isLoading ? <tr><td colSpan={6} className="py-12 text-center text-sm text-[#7a767e]">Carregando vagas...</td></tr> : filtered.length ? filtered.map(job => <tr key={job.id} className="border-b border-black/[0.05] last:border-0">
          <td className="px-3 py-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#fff0f2] text-[#E83F8F]"><BriefcaseBusiness className="h-4 w-4"/></span><div><p className="text-sm font-semibold">{job.title}</p>{job.salaryRange && <p className="mt-0.5 text-xs text-[#96929a]">{job.salaryRange}</p>}</div></div></td>
          <td className="px-3 py-4 text-sm text-[#69656d]">{job.department}</td>
          <td className="px-3 py-4"><span className="inline-flex items-center gap-1 text-sm text-[#69656d]"><MapPin className="h-3.5 w-3.5"/>{job.location} · {workplaceLabel[job.workplaceType]}</span></td>
          <td className="px-3 py-4"><Link href={`/admin/candidatos?jobId=${job.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-[#d63746] hover:text-[#ba2b39]"><UsersRound className="h-3.5 w-3.5"/>{job.applicationsCount} inscrição{job.applicationsCount === 1 ? "" : "ões"}</Link></td>
          <td className="px-3 py-4"><Badge className={job.status === "published" ? "border-0 bg-emerald-50 text-emerald-700" : job.status === "paused" ? "border-0 bg-amber-50 text-amber-700" : job.status === "closed" ? "border-0 bg-slate-100 text-slate-600" : "border-0 bg-violet-50 text-violet-700"}>{jobStatusLabel[job.status]}</Badge></td>
          <td className="px-3 py-4 text-right"><div className="inline-flex gap-1"><Link href={`/admin/candidatos?jobId=${job.id}`}><Button variant="ghost" size="sm" className="h-8 text-[#615d65] hover:bg-[#f4f3f5]"><UsersRound className="mr-1.5 h-3.5 w-3.5"/>Inscrições</Button></Link><Button variant="ghost" size="sm" onClick={() => { setEditing(job); setOpen(true); }} className="h-8 text-[#E83F8F] hover:bg-[#fff0f2] hover:text-[#C62F73]"><Edit3 className="mr-1.5 h-3.5 w-3.5"/>Editar</Button></div></td>
        </tr>) : <tr><td colSpan={6} className="py-16 text-center"><BriefcaseBusiness className="mx-auto h-6 w-6 text-[#E83F8F]"/><p className="mt-3 text-sm font-semibold">Nenhuma vaga encontrada</p><p className="mt-1 text-sm text-[#817d85]">Crie uma oportunidade ou ajuste seus filtros.</p></td></tr>}
      </tbody></table></div>
    </div>
  </DashboardLayout>;
}

function JobForm({ job, onDone }: { job: JobRecord | null; onDone: () => void }) {
  const create = trpc.recruitment.admin.jobs.create.useMutation();
  const update = trpc.recruitment.admin.jobs.update.useMutation();
  const [data, setData] = useState<JobPayload>(job ? { ...job, salaryRange: job.salaryRange ?? "", benefits: job.benefits ?? "" } : emptyJob);
  useEffect(() => setData(job ? { ...job, salaryRange: job.salaryRange ?? "", benefits: job.benefits ?? "" } : emptyJob), [job]);
  const updateField = <K extends keyof JobPayload>(key: K, value: JobPayload[K]) => setData(current => ({ ...current, [key]: value }));
  const handleSubmit = async (event: FormEvent) => { event.preventDefault(); if (job) await update.mutateAsync({ id: job.id, data }); else await create.mutateAsync(data); onDone(); };
  const pending = create.isPending || update.isPending;
  return <form onSubmit={handleSubmit} className="grid gap-4 pt-3">
    <div className="grid gap-4 sm:grid-cols-2">
      <AdminField label="Título da vaga" value={data.title} onChange={value => updateField("title", value)} required/><AdminField label="Departamento" value={data.department} onChange={value => updateField("department", value)} required/><AdminField label="Localização" value={data.location} onChange={value => updateField("location", value)} required/><AdminField label="Senioridade" value={data.level} onChange={value => updateField("level", value)} required/><AdminField label="Faixa salarial" value={data.salaryRange} onChange={value => updateField("salaryRange", value)} placeholder="Ex.: R$ 8 mil a R$ 12 mil"/>
      <SelectField label="Modelo de trabalho" value={data.workplaceType} onChange={value => updateField("workplaceType", value as JobPayload["workplaceType"])} options={[["remote", "Remoto"], ["hybrid", "Híbrido"], ["onsite", "Presencial"]]}/><SelectField label="Tipo de contrato" value={data.employmentType} onChange={value => updateField("employmentType", value as JobPayload["employmentType"])} options={[["full_time", "Tempo integral"], ["contract", "Pessoa jurídica"], ["internship", "Estágio"], ["freelance", "Freelance"]]}/><SelectField label="Status" value={data.status} onChange={value => updateField("status", value as JobPayload["status"])} options={[["draft", "Rascunho"], ["published", "Publicar agora"], ["paused", "Pausada"], ["closed", "Encerrada"]]}/>
    </div>
    <div><Label>Sobre a oportunidade</Label><Textarea required minLength={20} value={data.description} onChange={event => updateField("description", event.target.value)} className="mt-2 min-h-28" placeholder="Apresente o desafio, o contexto e o impacto esperado nesta posição."/></div>
    <div><Label>Requisitos</Label><Textarea required minLength={10} value={data.requirements} onChange={event => updateField("requirements", event.target.value)} className="mt-2 min-h-24" placeholder="Inclua um requisito por linha para melhor leitura na página pública."/></div>
    <div><Label>Benefícios</Label><Textarea value={data.benefits} onChange={event => updateField("benefits", event.target.value)} className="mt-2 min-h-20" placeholder="Inclua um benefício por linha, se aplicável."/></div>
    {(create.error || update.error) && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{(create.error ?? update.error)?.message}</p>}
    <div className="flex justify-end"><Button disabled={pending} type="submit" className="bg-[#E83F8F] font-semibold text-white hover:bg-[#C62F73]">{pending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{job ? "Salvar alterações" : "Criar vaga"}</Button></div>
  </form>;
}

function AdminField({ label, value, onChange, required, placeholder }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; placeholder?: string }) { return <div><Label>{label}{required && <span className="text-[#E83F8F]"> *</span>}</Label><Input required={required} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className="mt-2"/></div>; }
function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [string, string][] }) { return <div><Label>{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger className="mt-2"><SelectValue/></SelectTrigger><SelectContent>{options.map(([key, text]) => <SelectItem key={key} value={key}>{text}</SelectItem>)}</SelectContent></Select></div>; }

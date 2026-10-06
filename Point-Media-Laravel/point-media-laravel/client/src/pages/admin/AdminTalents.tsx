import DashboardLayout from "@/components/DashboardLayout";
import { AdminAccessDenied, AdminPageHeader } from "@/components/AdminPageHeader";
import { FotoPerfil } from "@/components/FotoPerfil";
import { ResumoProfissional } from "@/components/ProfessionalProfile";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { api } from "@/lib/api";
import { formatarData, rotulosStatusCandidatura } from "@/lib/recruitment";
import type { ApplicationSummary, Candidate, Talento } from "@shared/types";
import { useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, CheckCircle2, ChevronLeft, ChevronRight, Download, FileText, Link2, Loader2, MapPin, Search, Sparkles, UsersRound } from "lucide-react";
import { useDeferredValue, useState, type FormEvent } from "react";
import { Link } from "wouter";

export default function AdminTalents() {
  const { user: usuario, loading: carregando } = useAuth();
  const administrador = usuario?.role === "admin";
  const [busca, definirBusca] = useState("");
  const buscaAdiada = useDeferredValue(busca);
  const [area, definirArea] = useState("");
  const [comCurriculo, definirComCurriculo] = useState(false);
  const [pagina, definirPagina] = useState(1);
  const [selecionadoId, definirSelecionadoId] = useState<number | null>(null);
  const lista = api.recruitment.admin.talents.list.useQuery({ search: buscaAdiada, area, hasResume: comCurriculo ? 1 : undefined, page: pagina }, { enabled: administrador });
  const detalhes = api.recruitment.admin.talents.detail.useQuery({ id: selecionadoId ?? 0 }, { enabled: administrador && Boolean(selecionadoId) });
  const cliente = useQueryClient();
  if (!carregando && !administrador) return <AdminAccessDenied />;

  async function atualizarBanco() {
    await cliente.invalidateQueries({ predicate: consulta => /^(admin\.|applications\.|profile\.)/.test(String(consulta.queryKey[0])) });
  }

  return (
    <DashboardLayout>
      <AdminPageHeader eyebrow="Pessoas e possibilidades" title="Banco de talentos" description="Conheça perfis, explore repertórios e encontre a pessoa certa para uma oportunidade." />
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#ecdce8] bg-[linear-gradient(110deg,#fcf6fa,#f4eff9)] p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#b83b80]"><Sparkles className="h-6 w-6" /></span><div><h2 className="text-sm font-semibold text-[#4f3b58]">Talentos para os próximos capítulos.</h2><p className="mt-1 max-w-xl text-xs leading-6 text-[#8a7591]">Perfis cadastrados diretamente e pessoas que já participaram dos nossos processos. Abra um perfil para consultar o currículo ou vincular a uma vaga.</p></div></div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[#8c3c70]"><UsersRound className="h-4 w-4" />{lista.data?.total ?? 0} {lista.data?.total === 1 ? "talento" : "talentos"}</span>
      </div>

      <section aria-label="Filtros do banco de talentos" className="mb-6 grid gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 md:grid-cols-[1fr_220px_auto]">
        <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a397a8]" /><Input value={busca} onChange={evento => { definirBusca(evento.target.value); definirPagina(1); }} maxLength={100} placeholder="Buscar nome, competência ou cidade..." aria-label="Buscar talentos" className="h-11 border-[#e8e0eb] pl-10" /></div>
        <select aria-label="Filtrar por área profissional" value={area} onChange={evento => { definirArea(evento.target.value); definirPagina(1); }} className="h-11 rounded-md border border-[#e8e0eb] bg-white px-3 text-sm text-[#75677d]"><option value="">Todas as áreas</option>{lista.data?.areas.map(item => <option key={item} value={item}>{item}</option>)}</select>
        <label className="flex cursor-pointer items-center gap-2 px-2 text-sm text-[#75677d]"><input type="checkbox" checked={comCurriculo} onChange={evento => { definirComCurriculo(evento.target.checked); definirPagina(1); }} className="h-4 w-4 accent-[#E83F8F]" />Com currículo</label>
      </section>

      {lista.isLoading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, indice) => <div key={indice} className="h-60 animate-pulse rounded-2xl bg-[#eee9f0]" />)}</div> : lista.isError ? (
        <div role="alert" className="rounded-2xl border border-rose-100 bg-white p-10 text-center"><p className="font-semibold">Não foi possível carregar o banco de talentos.</p><Button variant="outline" className="mt-4" onClick={() => lista.refetch()}>Tentar novamente</Button></div>
      ) : lista.data?.data.length ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{lista.data.data.map(candidato => <CartaoTalento key={candidato.id} candidato={candidato} aoAbrir={() => definirSelecionadoId(candidato.id)} />)}</div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-[#95889c]"><p>Página {lista.data.currentPage} de {lista.data.lastPage}</p><div className="flex gap-2"><Button variant="outline" size="sm" disabled={pagina <= 1 || lista.isFetching} onClick={() => definirPagina(atual => atual - 1)}><ChevronLeft className="mr-1 h-4 w-4" />Anterior</Button><Button variant="outline" size="sm" disabled={pagina >= lista.data.lastPage || lista.isFetching} onClick={() => definirPagina(atual => atual + 1)}>Próxima<ChevronRight className="ml-1 h-4 w-4" /></Button></div></div>
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#e1d5e7] bg-white px-6 py-16 text-center"><UsersRound className="mx-auto h-9 w-9 text-[#c66b9e]" /><h2 className="mt-5 text-lg font-semibold">{busca || area || comCurriculo ? "Nenhum talento encontrado." : "Os próximos talentos começam aqui."}</h2><p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[#92809a]">{busca || area || comCurriculo ? "Tente outra busca ou ajuste os filtros para encontrar mais perfis." : "Quando uma pessoa salvar seu perfil, ela aparecerá neste banco, mesmo sem se candidatar a uma vaga."}</p>{(busca || area || comCurriculo) && <Button variant="outline" className="mt-5" onClick={() => { definirBusca(""); definirArea(""); definirComCurriculo(false); definirPagina(1); }}>Limpar filtros</Button>}</div>
      )}

      <Dialog open={Boolean(selecionadoId)} onOpenChange={aberto => { if (!aberto) definirSelecionadoId(null); }}>
        <DialogContent className="max-h-[92vh] sm:max-w-4xl overflow-y-auto bg-[#f8f5fa] p-0">
          <DialogHeader className="sr-only"><DialogTitle>Perfil do talento</DialogTitle><DialogDescription>Dados profissionais, currículo e oportunidades vinculadas.</DialogDescription></DialogHeader>
          {detalhes.isLoading ? <div className="flex items-center justify-center gap-2 p-16 text-sm text-[#8a7893]"><Loader2 className="h-5 w-5 animate-spin" />Carregando perfil...</div> : detalhes.isError ? <div role="alert" className="p-12 text-center"><p>Não foi possível carregar o perfil.</p><Button variant="outline" onClick={() => detalhes.refetch()} className="mt-4">Tentar novamente</Button></div> : detalhes.data && <DetalheTalento key={detalhes.data.candidate.id} candidato={detalhes.data.candidate} candidaturas={detalhes.data.applications} aoVincular={atualizarBanco} />}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

function CartaoTalento({ candidato, aoAbrir }: { candidato: Talento; aoAbrir: () => void }) {
  const competencias = candidato.skills.split(",").map(item => item.trim()).filter(Boolean).slice(0, 3);
  return (
    <article className="flex flex-col rounded-2xl border border-black/[0.07] bg-white p-5 transition-all hover:border-[#d5b3ce] hover:shadow-[0_8px_28px_rgba(69,35,76,0.06)]">
      <div className="flex items-start gap-3"><FotoPerfil nome={candidato.fullName} foto={candidato.photoUrl} className="h-14 w-14 shrink-0" /><div className="min-w-0 pt-1"><h2 className="break-words text-sm font-semibold">{candidato.fullName}</h2><p className="mt-1 text-xs text-[#a24f81]">{candidato.professionalArea}</p></div></div>
      <p className="mt-4 flex items-center gap-1.5 text-xs text-[#97899e]"><MapPin className="h-3.5 w-3.5" />{candidato.city}, {candidato.state}<span className="ml-auto">{candidato.yearsExperience} anos</span></p>
      <div className="mt-4 flex flex-wrap gap-1.5">{competencias.map((item, indice) => <Badge key={indice} variant="secondary" className="max-w-full truncate rounded-md bg-[#f6f2f8] font-normal text-[#85728f]">{item}</Badge>)}</div>
      <div className="mt-auto pt-5"><div className="mb-4 flex items-center justify-between border-t border-[#f0e9f3] pt-4 text-[11px] text-[#a193a7]"><span className="inline-flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" />{candidato.resumeOriginalName ? "Currículo disponível" : "Sem currículo"}</span><span>{candidato.applicationsCount} {candidato.applicationsCount === 1 ? "processo" : "processos"}</span></div><Button variant="outline" onClick={aoAbrir} className="h-10 w-full justify-between border-[#e8dfeC] font-semibold text-[#795086]">Ver perfil<ChevronRight className="h-4 w-4" /></Button></div>
    </article>
  );
}

function DetalheTalento({ candidato, candidaturas, aoVincular }: { candidato: Candidate; candidaturas: ApplicationSummary[]; aoVincular: () => Promise<void> }) {
  const [vinculando, definirVinculando] = useState(false);
  const [vagaId, definirVagaId] = useState("");
  const [anotacao, definirAnotacao] = useState("");
  const [erro, definirErro] = useState("");
  const [aviso, definirAviso] = useState("");
  const vagas = api.recruitment.admin.jobs.list.useQuery();
  const vincular = api.recruitment.admin.talents.assign.useMutation();
  const curriculo = api.recruitment.admin.talents.resumeUrl.useQuery({ id: candidato.id }, { enabled: false, retry: false });
  const vagasDisponiveis = (vagas.data ?? []).filter(vaga => vaga.status === "published" && !candidaturas.some(candidatura => candidatura.jobId === vaga.id));

  async function baixar() {
    definirErro("");
    const resultado = await curriculo.refetch();
    if (resultado.data) window.location.assign(resultado.data.url);
    else definirErro(resultado.error?.message ?? "Não foi possível baixar o currículo.");
  }

  async function enviarVinculo(evento: FormEvent) {
    evento.preventDefault(); definirErro(""); definirAviso("");
    try {
      await vincular.mutateAsync({ id: candidato.id, jobId: Number(vagaId), note: anotacao });
      await aoVincular(); definirVinculando(false); definirVagaId(""); definirAnotacao("");
      definirAviso("Talento vinculado à vaga. O processo já aparece na triagem e no acompanhamento do candidato.");
    } catch (falha) { definirErro(falha instanceof Error ? falha.message : "Não foi possível vincular o talento."); }
  }

  return (
    <div>
      <header className="border-b border-[#e9deee] bg-white p-6 pr-12 sm:p-8">
        <div className="flex items-center gap-4"><FotoPerfil nome={candidato.fullName} foto={candidato.photoUrl} className="h-20 w-20 shrink-0 text-2xl" /><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#bf79a1]">Banco de talentos</p><h2 className="mt-1 break-words text-2xl font-semibold tracking-tight">{candidato.fullName}</h2><p className="mt-2 text-sm text-[#a04f80]">{candidato.professionalArea}</p><p className="mt-1 text-xs text-[#95859d]">{candidato.city}, {candidato.state} · {candidato.yearsExperience} anos de experiência</p></div></div>
        <div className="mt-6 flex flex-wrap gap-2"><Button disabled={!candidato.resumeOriginalName || curriculo.isFetching} onClick={baixar} variant="outline" className="border-[#e8dfeC]">{curriculo.isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}Baixar currículo</Button><Button disabled={!candidato.resumeOriginalName || vinculando} onClick={() => { definirVinculando(true); definirAviso(""); }} className="bg-[#E83F8F] hover:bg-[#C62F73]"><Link2 className="mr-2 h-4 w-4" />Vincular a uma vaga</Button></div>
        {!candidato.resumeOriginalName && <p className="mt-3 text-xs text-[#a18a78]">Este perfil ainda não tem currículo. O candidato precisa adicioná-lo para participar de uma vaga.</p>}
      </header>
      <div className="grid gap-5 p-5 sm:p-7">
        {erro && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">{erro}</p>}
        {aviso && <p role="status" className="flex items-start gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />{aviso}</p>}
        {vinculando && <form onSubmit={enviarVinculo} className="rounded-2xl border border-[#e7cce1] bg-white p-6"><h3 className="flex items-center gap-2 font-semibold"><BriefcaseBusiness className="h-4 w-4 text-[#b83b80]" />Nova oportunidade</h3><p className="mt-2 text-xs leading-6 text-[#97849e]">O talento entrará na etapa de triagem, com o currículo atual. O vínculo ficará registrado como uma indicação da equipe.</p><Label htmlFor="vaga-talento" className="mt-5 block">Vaga publicada</Label><select id="vaga-talento" required value={vagaId} onChange={evento => definirVagaId(evento.target.value)} disabled={vagas.isLoading || vagas.isError || vincular.isPending} className="mt-2 h-11 w-full rounded-md border border-[#e8dfeC] bg-white px-3 text-sm"><option value="">Selecione uma oportunidade</option>{vagasDisponiveis.map(vaga => <option key={vaga.id} value={vaga.id}>{vaga.title} · {vaga.department}</option>)}</select>{vagas.isError ? <Button type="button" variant="ghost" size="sm" onClick={() => vagas.refetch()}>Tentar carregar vagas novamente</Button> : !vagas.isLoading && !vagasDisponiveis.length && <p className="mt-2 text-xs text-[#a18a78]">Não há vagas publicadas disponíveis para este perfil.</p>}<Label htmlFor="nota-talento" className="mt-4 block">Nota interna (opcional)</Label><Textarea id="nota-talento" value={anotacao} maxLength={1000} onChange={evento => definirAnotacao(evento.target.value)} className="mt-2 border-[#e8dfeC]" placeholder="O que conecta esse perfil à oportunidade?" /><div className="mt-5 flex justify-end gap-2"><Button type="button" variant="ghost" disabled={vincular.isPending} onClick={() => definirVinculando(false)}>Cancelar</Button><Button type="submit" disabled={!vagaId || vincular.isPending} className="bg-[#E83F8F] hover:bg-[#C62F73]">{vincular.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Confirmar vínculo</Button></div></form>}
        <ResumoProfissional candidato={candidato} />
        <section className="rounded-2xl border border-black/[0.07] bg-white p-6"><h3 className="font-semibold">Oportunidades vinculadas</h3>{candidaturas.length ? <div className="mt-4 grid gap-3">{candidaturas.map(candidatura => <div key={candidatura.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#eee7f1] p-4"><div><p className="text-sm font-semibold">{candidatura.jobTitle}</p><p className="mt-1 text-xs text-[#95859d]">{candidatura.source === "admin" ? "Vinculada pela equipe" : "Candidatura enviada"} · {formatarData(candidatura.submittedAt)}</p></div><div className="flex items-center gap-3"><Badge variant="secondary" className="bg-[#f8eef5] text-[#a24f81]">{rotulosStatusCandidatura[candidatura.status]}</Badge><Link href={"/admin/candidatos?jobId=" + candidatura.jobId} className="text-xs font-semibold text-[#a24f81]">Ver triagem</Link></div></div>)}</div> : <p className="mt-3 text-sm leading-7 text-[#95859d]">Este talento ainda não participa de uma vaga. Você pode escolher uma oportunidade para iniciar o processo.</p>}</section>
      </div>
    </div>
  );
}

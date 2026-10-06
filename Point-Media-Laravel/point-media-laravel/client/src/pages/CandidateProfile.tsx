import { FotoPerfil } from "@/components/FotoPerfil";
import { ResumoProfissional } from "@/components/ProfessionalProfile";
import { PublicHeader } from "@/components/PublicHeader";
import { PublicFooter } from "@/components/PublicFooter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { api } from "@/lib/api";
import { arquivoParaEnvio, TIPOS_CURRICULO } from "@/lib/files";
import { formatarData, rotulosStatusCandidatura } from "@/lib/recruitment";
import type { Candidate, DadosPerfil, PerfilProfissional, User } from "@shared/types";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BriefcaseBusiness, Camera, Check, CheckCircle2, Download, FileText, GraduationCap, Loader2, MapPin, Pencil, Save, Sparkles, Trash2, UploadCloud, UserRound } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { Link } from "wouter";

const QUADRO = "rounded-2xl border border-black/[0.07] bg-white p-6 sm:p-7";

function dadosIniciais(candidato: Candidate | null, usuario: User): DadosPerfil {
  return {
    fullName: candidato?.fullName ?? usuario.name, email: candidato?.email ?? usuario.email,
    phone: candidato?.phone ?? "", city: candidato?.city ?? "", state: candidato?.state ?? "",
    professionalArea: candidato?.professionalArea ?? "", yearsExperience: candidato?.yearsExperience ?? 0,
    skills: candidato?.skills ?? "", portfolioUrl: candidato?.portfolioUrl ?? "",
    linkedinUrl: candidato?.linkedinUrl ?? "", availability: candidato?.availability ?? "",
    education: candidato?.education ?? "", courses: candidato?.courses ?? "", presentation: candidato?.presentation ?? "",
  };
}

export default function CandidateProfile() {
  const { user: usuario, isAuthenticated: estaAutenticado, loading: carregando } = useAuth();
  const consulta = api.recruitment.profile.get.useQuery(undefined, { enabled: estaAutenticado });
  return (
    <div className="min-h-screen bg-[#f7f5f8] text-[#29212e]">
      <PublicHeader />
      {carregando || (estaAutenticado && consulta.isLoading) ? (
        <main className="container flex min-h-[65vh] items-center justify-center gap-3 text-sm text-[#807586]"><Loader2 className="h-5 w-5 animate-spin" /> Carregando seu perfil...</main>
      ) : !estaAutenticado ? (
        <main className="container flex min-h-[70vh] items-center justify-center">
          <div className="max-w-md text-center"><UserRound className="mx-auto h-10 w-10 text-[#E83F8F]" /><h1 className="mt-5 text-3xl font-semibold tracking-tight">Seu talento merece ser visto.</h1><p className="mt-3 text-sm leading-7 text-[#807586]">Crie seu perfil, adicione seu currículo e faça parte do banco de talentos da Point Media.</p><Link href="/acesso" onClick={() => sessionStorage.setItem("point-media-login-next", "/perfil")}><Button className="mt-6 bg-[#E83F8F] hover:bg-[#C62F73]">Acessar meu perfil <ArrowRight className="ml-2 h-4 w-4" /></Button></Link></div>
        </main>
      ) : usuario?.role === "admin" ? (
        <main className="container py-20 text-center"><h1 className="text-2xl font-semibold">Encontre o próximo talento da equipe.</h1><Link href="/admin/talentos"><Button className="mt-6 bg-[#E83F8F] hover:bg-[#C62F73]">Abrir banco de talentos</Button></Link></main>
      ) : consulta.isError || !consulta.data ? (
        <main className="container py-20 text-center"><h1 className="text-xl font-semibold">Não foi possível carregar seu perfil.</h1><Button variant="outline" onClick={() => consulta.refetch()} className="mt-5">Tentar novamente</Button></main>
      ) : <ConteudoPerfil key={usuario?.id} perfil={consulta.data} />}
      <PublicFooter />
    </div>
  );
}

function ConteudoPerfil({ perfil }: { perfil: PerfilProfissional }) {
  const cliente = useQueryClient();
  const [editando, definirEditando] = useState(!perfil.candidate);
  const [dados, definirDados] = useState<DadosPerfil>(() => dadosIniciais(perfil.candidate, perfil.user));
  const [curriculo, definirCurriculo] = useState<File | null>(null);
  const [erro, definirErro] = useState("");
  const [aviso, definirAviso] = useState("");
  const salvar = api.recruitment.profile.save.useMutation();
  const enviarFoto = api.recruitment.profile.photo.useMutation();
  const removerFoto = api.recruitment.profile.removePhoto.useMutation();
  const baixarCurriculo = api.recruitment.profile.resumeUrl.useQuery(undefined, { enabled: false, retry: false });
  const candidato = perfil.candidate;
  const nome = candidato?.fullName ?? perfil.user.name;
  const alterandoFoto = enviarFoto.isPending || removerFoto.isPending;
  const possuiCurriculo = Boolean(candidato?.resumeOriginalName);
  const atualizarCampo = <K extends keyof DadosPerfil>(campo: K, valor: DadosPerfil[K]) => definirDados(atual => ({ ...atual, [campo]: valor }));

  function atualizarUsuario(usuario: User) {
    cliente.setQueryData(["auth.me", null], usuario);
    cliente.setQueryData<PerfilProfissional>(["profile.me", null], atual => atual ? ({
      ...atual, user: usuario, candidate: atual.candidate ? { ...atual.candidate, photoUrl: usuario.photoUrl } : null,
    }) : atual);
  }

  async function alterarFoto(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.currentTarget.files?.[0];
    evento.currentTarget.value = "";
    if (!arquivo) return;
    definirErro(""); definirAviso("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(arquivo.type) || arquivo.size > 2 * 1024 * 1024) {
      definirErro("Escolha uma foto JPG, PNG ou WebP com até 2 MB."); return;
    }
    try {
      const resultado = await enviarFoto.mutateAsync({ photo: await arquivoParaEnvio(arquivo) });
      atualizarUsuario(resultado.user);
      definirAviso("Foto de perfil atualizada.");
    } catch (falha) { definirErro(falha instanceof Error ? falha.message : "Não foi possível salvar a foto."); }
  }

  async function excluirFoto() {
    definirErro(""); definirAviso("");
    try {
      const resultado = await removerFoto.mutateAsync();
      atualizarUsuario(resultado.user); definirAviso("Foto removida.");
    } catch (falha) { definirErro(falha instanceof Error ? falha.message : "Não foi possível remover a foto."); }
  }

  function escolherCurriculo(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.currentTarget.files?.[0];
    evento.currentTarget.value = "";
    if (!arquivo) return;
    if (!TIPOS_CURRICULO.includes(arquivo.type) || arquivo.size > 5 * 1024 * 1024) {
      definirErro("Escolha um currículo em PDF, DOC ou DOCX com até 5 MB."); return;
    }
    definirCurriculo(arquivo); definirErro("");
  }

  async function salvarPerfil(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); definirErro(""); definirAviso("");
    try {
      const resultado = await salvar.mutateAsync({ ...dados, ...(curriculo ? { resume: await arquivoParaEnvio(curriculo) } : {}) });
      cliente.setQueryData(["profile.me", null], resultado);
      atualizarUsuario(resultado.user);
      await cliente.invalidateQueries({ predicate: consulta => /^(applications\.|admin\.talents)/.test(String(consulta.queryKey[0])) });
      definirCurriculo(null); definirEditando(false); definirAviso("Perfil salvo. Você já faz parte do nosso banco de talentos.");
    } catch (falha) { definirErro(falha instanceof Error ? falha.message : "Não foi possível salvar seu perfil."); }
  }

  async function abrirCurriculo() {
    const resultado = await baixarCurriculo.refetch();
    if (resultado.data) window.location.assign(resultado.data.url);
    else definirErro(resultado.error?.message ?? "Não foi possível baixar o currículo.");
  }

  function iniciarEdicao() {
    definirDados(dadosIniciais(candidato, perfil.user)); definirEditando(true); definirErro(""); definirAviso("");
  }

  return (
    <main className="container max-w-6xl py-8 sm:py-12">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#a84c80]">Seu espaço na Point Media</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Meu perfil profissional</h1><p className="mt-2 text-sm leading-6 text-[#817686]">Um lugar para suas experiências e suas próximas possibilidades.</p></div>
        <Link href="/candidaturas" className="inline-flex items-center gap-2 text-sm font-semibold text-[#6e5678]">Minhas candidaturas <ArrowRight className="h-4 w-4" /></Link>
      </div>

      <section className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_8px_35px_rgba(42,22,48,0.04)]">
        <div className="relative h-36 overflow-hidden bg-[#25192e] sm:h-44">
          <div className="absolute -right-12 -top-24 h-80 w-80 rounded-full border border-[#df6ca8]/25" />
          <div className="absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full border border-[#df6ca8]/15" />
          <div className="absolute left-1/2 top-0 h-44 w-64 rounded-full bg-[#b7397d]/25 blur-3xl" />
          <div className="absolute left-7 top-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50">Pessoas. Repertório. Possibilidades.</div>
          {candidato && <span className="absolute right-6 top-6 hidden items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white/85 sm:inline-flex"><CheckCircle2 className="h-3.5 w-3.5 text-[#d3e59b]" /> No banco de talentos</span>}
        </div>
        <div className="relative px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="relative w-fit">
                <FotoPerfil nome={nome} foto={perfil.user.photoUrl} className="h-28 w-28 rounded-3xl border-[5px] border-white text-3xl shadow-md" />
                <label htmlFor="foto-perfil" aria-label="Adicionar ou trocar foto de perfil" className={"absolute -bottom-1 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[3px] border-white bg-[#E83F8F] text-white shadow-sm focus-within:ring-2 focus-within:ring-[#E83F8F] " + (alterandoFoto ? "pointer-events-none opacity-70" : "hover:bg-[#C62F73]")}>
                  {alterandoFoto ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  <input id="foto-perfil" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={alterandoFoto} onChange={alterarFoto} />
                </label>
              </div>
              <h2 className="mt-4 break-words text-2xl font-semibold tracking-[-0.035em]">{nome}</h2>
              <p className="mt-1 text-sm text-[#807387]">{candidato?.professionalArea || "Seu próximo capítulo começa aqui."}</p>
              {candidato && <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#8a7e91]"><span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{candidato.city}, {candidato.state}</span><span>{candidato.yearsExperience} {candidato.yearsExperience === 1 ? "ano" : "anos"} de experiência</span></div>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {perfil.user.photoUrl && <Button variant="ghost" size="sm" onClick={excluirFoto} disabled={alterandoFoto} className="text-[#817686]"><Trash2 className="mr-1.5 h-3.5 w-3.5" /> Remover foto</Button>}
              {!editando && <Button variant="outline" onClick={iniciarEdicao} className="h-10 border-[#e8e0eb]"><Pencil className="mr-2 h-4 w-4" />Editar perfil</Button>}
            </div>
          </div>
          <p className="mt-4 text-[11px] text-[#a195a6]">Foto em JPG, PNG ou WebP, até 2 MB.</p>
        </div>
      </section>

      <div className="mt-5" aria-live="polite">
        {aviso && <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"><CheckCircle2 className="h-4 w-4 shrink-0" />{aviso}</p>}
        {erro && <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-800">{erro}</p>}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="grid gap-5">
          <section className={QUADRO}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8edf4] text-[#b83b80]"><Sparkles className="h-5 w-5" /></span>
            <h2 className="mt-4 text-base font-semibold">Seu talento, em destaque.</h2>
            <p className="mt-2 text-xs leading-6 text-[#827689]">Salve seu perfil para que nossa equipe conheça seu trabalho e encontre oportunidades para você.</p>
            <div className="mt-5 grid gap-3 border-t border-black/[0.06] pt-5">
              <Etapa concluida={Boolean(candidato)} texto="Dados profissionais" />
              <Etapa concluida={possuiCurriculo} texto="Currículo atualizado" />
              <Etapa concluida={Boolean(perfil.user.photoUrl)} texto="Foto de perfil (opcional)" />
            </div>
          </section>
          <section className={QUADRO}>
            <FileText className="h-5 w-5 text-[#b83b80]" />
            <h2 className="mt-3 text-sm font-semibold">Meu currículo</h2>
            <p className="mt-2 break-all text-xs leading-6 text-[#827689]">{candidato?.resumeOriginalName ?? "Adicione seu currículo para a equipe vincular você a uma oportunidade."}</p>
            {possuiCurriculo ? <Button onClick={abrirCurriculo} disabled={baixarCurriculo.isFetching} variant="outline" size="sm" className="mt-4 w-full border-[#e8e0eb]">{baixarCurriculo.isFetching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}Baixar currículo</Button> : !editando && <Button variant="outline" size="sm" onClick={iniciarEdicao} className="mt-4 w-full">Adicionar currículo</Button>}
          </section>
          <div className="rounded-2xl bg-[#ede7f1] p-5"><p className="text-xs leading-6 text-[#77677f]">Seu perfil é acessível à equipe de recrutamento. Você pode atualizar seus dados e currículo a qualquer momento.</p></div>
        </aside>

        <div className="min-w-0">
          {editando ? (
            <form id="editar-perfil" onSubmit={salvarPerfil} className="grid gap-5">
              <SecaoEdicao titulo="Vamos conhecer você" texto="Comece com seus dados de contato." icone={<UserRound className="h-5 w-5" />}>
                <Campo rotulo="Nome completo" nome="fullName" valor={dados.fullName} aoAlterar={valor => atualizarCampo("fullName", valor)} obrigatorio minimo={3} maximo={180} />
                <Campo rotulo="E-mail de contato" nome="email" tipo="email" valor={dados.email} aoAlterar={valor => atualizarCampo("email", valor)} obrigatorio maximo={255} />
                <Campo rotulo="Telefone" nome="phone" tipo="tel" valor={dados.phone} aoAlterar={valor => atualizarCampo("phone", valor)} obrigatorio minimo={8} maximo={40} exemplo="(15) 99999-9999" />
                <Campo rotulo="Cidade" nome="city" valor={dados.city} aoAlterar={valor => atualizarCampo("city", valor)} obrigatorio minimo={2} maximo={100} />
                <Campo rotulo="Estado" nome="state" valor={dados.state} aoAlterar={valor => atualizarCampo("state", valor)} obrigatorio minimo={2} maximo={100} exemplo="SP" />
                <Campo rotulo="Disponibilidade" nome="availability" valor={dados.availability} aoAlterar={valor => atualizarCampo("availability", valor)} obrigatorio minimo={2} maximo={120} exemplo="Imediata, 30 dias..." />
              </SecaoEdicao>
              <SecaoEdicao titulo="Seu repertório profissional" texto="Conte o que você faz e o que gostaria de construir." icone={<BriefcaseBusiness className="h-5 w-5" />}>
                <Campo rotulo="Área profissional" nome="professionalArea" valor={dados.professionalArea} aoAlterar={valor => atualizarCampo("professionalArea", valor)} obrigatorio minimo={2} maximo={120} exemplo="Design, Tecnologia, Marketing..." />
                <div><Label htmlFor="yearsExperience">Anos de experiência <span className="text-[#E83F8F]">*</span></Label><Input id="yearsExperience" name="yearsExperience" type="number" min={0} max={60} required value={dados.yearsExperience} onChange={evento => atualizarCampo("yearsExperience", Number(evento.target.value))} className="mt-2 h-11 border-[#e8e0eb]" /></div>
                <div className="sm:col-span-2"><Campo rotulo="Competências" nome="skills" valor={dados.skills} aoAlterar={valor => atualizarCampo("skills", valor)} obrigatorio minimo={2} maximo={1000} exemplo="Figma, identidade visual, direção de arte..." /><p className="mt-2 text-xs text-[#95889c]">Separe suas competências por vírgulas.</p></div>
                <div className="sm:col-span-2"><Label htmlFor="presentation">Apresentação profissional <span className="text-[#E83F8F]">*</span></Label><Textarea id="presentation" name="presentation" required minLength={20} maxLength={5000} value={dados.presentation} onChange={evento => atualizarCampo("presentation", evento.target.value)} className="mt-2 min-h-36 border-[#e8e0eb] leading-7" placeholder="Conte sua trajetória, seus interesses e o que você pode trazer para a equipe." /><p className="mt-2 text-right text-[11px] text-[#a294a9]">{dados.presentation.length}/5000</p></div>
              </SecaoEdicao>
              <SecaoEdicao titulo="Formação e presença digital" texto="Compartilhe seus estudos e trabalhos. Estes campos são opcionais." icone={<GraduationCap className="h-5 w-5" />}>
                <Campo rotulo="Formação" nome="education" valor={dados.education ?? ""} aoAlterar={valor => atualizarCampo("education", valor)} maximo={1000} exemplo="Curso e instituição" />
                <Campo rotulo="Cursos e certificações" nome="courses" valor={dados.courses ?? ""} aoAlterar={valor => atualizarCampo("courses", valor)} maximo={1000} />
                <Campo rotulo="LinkedIn" nome="linkedinUrl" tipo="url" valor={dados.linkedinUrl ?? ""} aoAlterar={valor => atualizarCampo("linkedinUrl", valor)} maximo={500} exemplo="https://linkedin.com/in/..." />
                <Campo rotulo="Portfólio" nome="portfolioUrl" tipo="url" valor={dados.portfolioUrl ?? ""} aoAlterar={valor => atualizarCampo("portfolioUrl", valor)} maximo={500} exemplo="https://..." />
              </SecaoEdicao>
              <section className={QUADRO}>
                <h2 className="text-base font-semibold">Seu currículo</h2><p className="mt-2 text-xs leading-6 text-[#827689]">A equipe usará este arquivo para conhecer sua experiência e incluir você em uma vaga.</p>
                <label htmlFor="curriculo-perfil" className="mt-5 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-[#e3d6e7] bg-[#fbf8fc] px-5 py-7 text-center transition-colors hover:border-[#c95a96] focus-within:ring-2 focus-within:ring-[#E83F8F]">
                  <UploadCloud className="h-7 w-7 text-[#b83b80]" /><span className="mt-3 break-all text-sm font-medium">{curriculo?.name ?? candidato?.resumeOriginalName ?? "Clique para adicionar seu currículo"}</span><span className="mt-2 text-xs text-[#95889c]">PDF, DOC ou DOCX · até 5 MB</span>
                  <input id="curriculo-perfil" name="resume" type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={escolherCurriculo} />
                </label>
                {curriculo && <Button type="button" variant="ghost" size="sm" onClick={() => definirCurriculo(null)} className="mt-2 text-[#817686]">Cancelar troca de arquivo</Button>}
              </section>
              <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e8e0eb] bg-white/95 p-4 shadow-lg backdrop-blur">
                <p className="max-w-xs text-xs leading-5 text-[#8e8096]">Ao salvar, seu perfil fica disponível no banco de talentos da Point Media.</p>
                <div className="flex items-center gap-2">{candidato && <Button type="button" variant="ghost" disabled={salvar.isPending} onClick={() => { definirEditando(false); definirCurriculo(null); definirErro(""); }}>Cancelar</Button>}<Button disabled={salvar.isPending} type="submit" className="h-11 bg-[#E83F8F] px-5 hover:bg-[#C62F73]">{salvar.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}{salvar.isPending ? "Salvando..." : "Salvar perfil"}</Button></div>
              </div>
            </form>
          ) : candidato && (
            <div className="grid gap-5">
              <ResumoProfissional candidato={candidato} />
              <section className={QUADRO}>
                <div className="flex items-center justify-between"><h2 className="text-base font-semibold">Suas oportunidades</h2><Link href="/candidaturas" className="text-xs font-semibold text-[#b83b80]">Ver todas</Link></div>
                {perfil.applications.length ? <div className="mt-4 grid gap-3">{perfil.applications.slice(0, 3).map(candidatura => <div key={candidatura.id} className="rounded-xl border border-[#eee7f1] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">{candidatura.jobTitle}</h3><Badge variant="secondary" className="bg-[#f6edf3] text-[#a53270]">{rotulosStatusCandidatura[candidatura.status]}</Badge></div><p className="mt-2 text-xs text-[#93869b]">{candidatura.source === "admin" ? "Vinculada pela equipe" : "Candidatura enviada"} · {formatarData(candidatura.submittedAt)}</p></div>)}</div> : <p className="mt-4 rounded-xl bg-[#faf7fb] p-5 text-sm leading-7 text-[#88788f]">Seu perfil já pode ser encontrado pela equipe. Quando você participar de uma vaga, ela aparecerá aqui.</p>}
              </section>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function Etapa({ concluida, texto }: { concluida: boolean; texto: string }) {
  return <div className="flex items-center gap-2.5 text-xs text-[#827689]"><span className={"flex h-5 w-5 items-center justify-center rounded-full " + (concluida ? "bg-[#edf4e4] text-[#618735]" : "border border-[#ded5e3] bg-white")}>{concluida && <Check className="h-3 w-3" />}</span>{texto}</div>;
}

function SecaoEdicao({ titulo, texto, icone, children }: { titulo: string; texto: string; icone: ReactNode; children: ReactNode }) {
  return <section className={QUADRO}><div className="mb-6 flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8edf4] text-[#b83b80]">{icone}</span><div><h2 className="text-base font-semibold">{titulo}</h2><p className="mt-1 text-xs leading-6 text-[#95889c]">{texto}</p></div></div><div className="grid gap-5 sm:grid-cols-2">{children}</div></section>;
}

function Campo({ rotulo, nome, valor, aoAlterar, obrigatorio, tipo = "text", exemplo, minimo, maximo }: { rotulo: string; nome: string; valor: string; aoAlterar: (valor: string) => void; obrigatorio?: boolean; tipo?: string; exemplo?: string; minimo?: number; maximo?: number }) {
  return <div><Label htmlFor={nome}>{rotulo}{obrigatorio && <span className="text-[#E83F8F]"> *</span>}</Label><Input id={nome} name={nome} type={tipo} autoComplete={nome === "email" ? "email" : nome === "phone" ? "tel" : nome === "fullName" ? "name" : undefined} required={obrigatorio} value={valor} onChange={evento => aoAlterar(evento.target.value)} minLength={minimo} maxLength={maximo} placeholder={exemplo} className="mt-2 h-11 border-[#e8e0eb]" /></div>;
}

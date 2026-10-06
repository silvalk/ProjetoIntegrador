import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/_core/hooks/useAuth";
import { api } from "@/lib/api";
import { ArrowLeft, CheckCircle2, FileText, Loader2, LockKeyhole, LogOut, UploadCloud, UserRound } from "lucide-react";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";

const tiposPermitidos = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
const TAMANHO_MAXIMO_CURRICULO = 5 * 1024 * 1024;

function converterParaBase64(arquivo: File) {
  return new Promise<string>((resolver, rejeitar) => {
    const leitorArquivo = new FileReader();
    leitorArquivo.onerror = () => rejeitar(new Error("Não foi possível ler o arquivo."));
    leitorArquivo.onload = () => resolver(String(leitorArquivo.result).split(",")[1] ?? "");
    leitorArquivo.readAsDataURL(arquivo);
  });
}

export default function ApplyJob() {
  const [, parametros] = useRoute("/vagas/:slug/candidatar");
  const { isAuthenticated: estaAutenticado, loading: carregando, logout: sair } = useAuth();
  const [, navegar] = useLocation();
  async function handleLogout() {
    await sair();
    navegar("/");
  }
  const entradaVaga = useMemo(() => ({ slug: parametros?.slug ?? "" }), [parametros?.slug]);
  const consultaVaga = api.recruitment.public.jobBySlug.useQuery(entradaVaga, { enabled: Boolean(parametros?.slug) });
  const enviar = api.recruitment.applications.submit.useMutation();
  const [curriculo, definirCurriculo] = useState<File | null>(null);
  const [erroFormulario, definirErroFormulario] = useState("");
  const [enviado, definirEnviado] = useState(false);
  const vaga = consultaVaga.data;
  const selecionarArquivo = (evento: ChangeEvent<HTMLInputElement>) => {
    const arquivo = evento.target.files?.[0] ?? null;
    if (!arquivo) return;
    if (!tiposPermitidos.includes(arquivo.type) || arquivo.size > TAMANHO_MAXIMO_CURRICULO) {
      definirCurriculo(null); definirErroFormulario("Envie um currículo em PDF, DOC ou DOCX com no máximo 5 MB."); return;
    }
    definirCurriculo(arquivo); definirErroFormulario("");
  };
  const enviarFormulario = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault(); definirErroFormulario("");
    if (!vaga) return;
    if (!curriculo) { definirErroFormulario("Anexe seu currículo para enviar a candidatura."); return; }
    const dados = new FormData(evento.currentTarget);
    try {
      await enviar.mutateAsync({
        jobId: vaga.id, fullName: String(dados.get("fullName") ?? ""), email: String(dados.get("email") ?? ""), phone: String(dados.get("phone") ?? ""), city: String(dados.get("city") ?? ""), state: String(dados.get("state") ?? ""), professionalArea: String(dados.get("professionalArea") ?? ""), yearsExperience: Number(dados.get("yearsExperience") ?? 0), skills: String(dados.get("skills") ?? ""), portfolioUrl: String(dados.get("portfolioUrl") ?? ""), linkedinUrl: String(dados.get("linkedinUrl") ?? ""), availability: String(dados.get("availability") ?? ""), education: String(dados.get("education") ?? ""), courses: String(dados.get("courses") ?? ""), presentation: String(dados.get("presentation") ?? ""),
        resume: { name: curriculo.name, mimeType: curriculo.type as "application/pdf", size: curriculo.size, base64: await converterParaBase64(curriculo) },
      }); definirEnviado(true);
    } catch (erro) { definirErroFormulario(erro instanceof Error ? erro.message : "Não foi possível enviar sua candidatura. Tente novamente."); }
  };
  if (consultaVaga.isLoading || carregando) return <div className="min-h-screen bg-[#fafafb]"><div className="container py-16 text-sm text-[#76727b]">Carregando a candidatura...</div></div>;
  if (consultaVaga.isError) return <div className="min-h-screen bg-[#fafafb]"><div className="container py-16"><Link href="/#vagas" className="text-sm font-semibold text-[#E83F8F]">Voltar para vagas</Link><h1 className="mt-7 text-3xl font-semibold">Não foi possível carregar esta vaga.</h1><Button onClick={() => consultaVaga.refetch()} variant="outline" className="mt-5">Tentar novamente</Button></div></div>;
  if (!vaga) return <div className="min-h-screen bg-[#fafafb]"><div className="container py-16"><Link href="/#vagas" className="text-sm font-semibold text-[#E83F8F]">Voltar para vagas</Link><h1 className="mt-7 text-3xl font-semibold">Esta vaga não está mais disponível.</h1></div></div>;
  if (!estaAutenticado) return <div className="min-h-screen bg-[#fafafb]"><header className="border-b bg-white"><div className="container flex h-[74px] items-center justify-between"><Brand /><Link href={`/vagas/${vaga.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[#67636b]"><ArrowLeft className="h-4 w-4"/> Voltar à vaga</Link></div></header><main className="container flex min-h-[calc(100vh-74px)] items-center justify-center py-12"><div className="max-w-lg rounded-2xl border border-black/[0.07] bg-white p-8 text-center shadow-sm"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#fff0f2] text-[#E83F8F]"><LockKeyhole className="h-5 w-5"/></span><h1 className="mt-5 text-2xl font-semibold tracking-[-0.04em]">Entre para se candidatar</h1><p className="mt-3 text-sm leading-6 text-[#77737b]">Para proteger seus dados e permitir que você acompanhe a candidatura para <strong>{vaga.title}</strong>, entre com sua conta antes de continuar.</p><Link href="/acesso" onClick={() => sessionStorage.setItem("point-media-login-next", `/vagas/${vaga.slug}/candidatar`)}><Button className="mt-7 h-11 bg-[#E83F8F] font-semibold text-white hover:bg-[#C62F73]">Entrar e continuar</Button></Link></div></main></div>;
  if (enviado) return <div className="min-h-screen bg-[#fafafb]"><header className="border-b bg-white"><div className="container flex h-[74px] items-center justify-between"><Brand /><div className="flex items-center gap-3"><Link href="/perfil" className="hidden items-center gap-1.5 text-sm font-semibold text-[#66616a] sm:inline-flex"><UserRound className="h-4 w-4" />Perfil</Link><Button variant="outline" onClick={handleLogout} className="border-black/[0.1] font-semibold"><LogOut className="mr-1.5 h-4 w-4" />Sair</Button><Link href="/candidaturas" className="text-sm font-semibold text-[#E83F8F]">Minhas candidaturas</Link></div></div></header><main className="container flex min-h-[calc(100vh-74px)] items-center justify-center py-12"><div className="max-w-lg rounded-2xl border border-black/[0.07] bg-white p-8 text-center shadow-sm"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#edfbf4] text-[#129a62]"><CheckCircle2 className="h-7 w-7"/></span><h1 className="mt-5 text-3xl font-semibold tracking-[-0.05em]">Candidatura enviada.</h1><p className="mt-3 text-sm leading-6 text-[#77737b]">Recebemos seu currículo para <strong>{vaga.title}</strong>. Você pode acompanhar cada etapa do processo na sua área.</p><Link href="/candidaturas"><Button className="mt-7 h-11 bg-[#E83F8F] font-semibold text-white hover:bg-[#C62F73]">Acompanhar esta candidatura</Button></Link></div></main></div>;
  return <div className="min-h-screen bg-[#f8f8f9]"><header className="border-b border-black/[0.06] bg-white"><div className="container flex h-[74px] items-center justify-between"><Brand /><div className="flex items-center gap-4"><Link href={`/vagas/${vaga.slug}`} className="hidden items-center gap-2 text-sm font-semibold text-[#67636b] sm:inline-flex"><ArrowLeft className="h-4 w-4"/> Voltar à vaga</Link><div className="flex items-center gap-3"><Link href="/perfil" className="hidden items-center gap-1.5 text-sm font-semibold text-[#66616a] sm:inline-flex"><UserRound className="h-4 w-4" />Perfil</Link><Button variant="outline" onClick={handleLogout} className="border-black/[0.1] font-semibold"><LogOut className="mr-1.5 h-4 w-4" />Sair</Button><Link href="/candidaturas" className="text-sm font-semibold text-[#E83F8F]">Minhas candidaturas</Link></div></div></div></header><main className="container max-w-5xl py-10 sm:py-14"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#E83F8F]">Candidatura</p><h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Apresente sua trajetória para {vaga.title}</h1><p className="mt-3 text-sm leading-6 text-[#77737b]">Preencha os dados abaixo. Apenas a equipe responsável pelo recrutamento terá acesso ao seu currículo.</p></div><form onSubmit={enviarFormulario} className="grid gap-5"><section className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-7"><h2 className="text-base font-semibold">Informações pessoais</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Nome completo" name="fullName" required placeholder="Seu nome"/><Field label="E-mail" name="email" required type="email" placeholder="seu@email.com"/><Field label="Telefone" name="phone" required placeholder="(11) 99999-9999"/><Field label="Cidade" name="city" required placeholder="São Paulo"/><Field label="Estado" name="state" required placeholder="SP"/></div></section><section className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-7"><h2 className="text-base font-semibold">Informações profissionais</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Área profissional" name="professionalArea" required placeholder="Ex.: Design, Tecnologia"/><Field label="Anos de experiência" name="yearsExperience" required type="number" min="0" max="60" placeholder="Ex.: 3"/><Field label="Disponibilidade" name="availability" required placeholder="Ex.: Em até 30 dias"/><Field label="Competências" name="skills" required placeholder="Ex.: React, Figma, Liderança"/><Field label="Portfólio" name="portfolioUrl" type="url" placeholder="https://"/><Field label="LinkedIn" name="linkedinUrl" type="url" placeholder="https://linkedin.com/in/..."/><Field label="Formação" name="education" placeholder="Curso ou instituição"/><Field label="Cursos relevantes" name="courses" placeholder="Certificações e cursos"/></div><div className="mt-4"><Label htmlFor="presentation">Apresentação</Label><Textarea id="presentation" name="presentation" required minLength={20} className="mt-2 min-h-28 resize-y border-black/[0.1]" placeholder="Conte um pouco sobre sua trajetória, projetos e o que procura neste momento."/></div></section><section className="rounded-2xl border border-black/[0.07] bg-white p-5 sm:p-7"><h2 className="text-base font-semibold">Currículo</h2><p className="mt-1 text-xs text-[#827e86]">PDF, DOC ou DOCX, com no máximo 5 MB.</p><label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#e4a6ad] bg-[#fffafb] px-5 py-9 text-center transition-colors hover:bg-[#fff3f4]"><input type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className="sr-only" onChange={selecionarArquivo}/><UploadCloud className="h-6 w-6 text-[#E83F8F]"/><span className="mt-3 text-sm font-semibold text-[#4b484f]">{curriculo ? curriculo.name : "Clique para escolher seu currículo"}</span><span className="mt-1 text-xs text-[#8d8990]">{curriculo ? `${Math.ceil(curriculo.size / 1024)} KB · pronto para envio` : "Seu arquivo ficará vinculado apenas a esta candidatura."}</span></label></section>{erroFormulario && <p role="alert" className="rounded-xl bg-[#fff0f1] px-4 py-3 text-sm font-medium text-[#c63442]">{erroFormulario}</p>}<div className="flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center"><p className="max-w-lg text-xs leading-5 text-[#89858c]">Ao enviar, você concorda com o uso dos seus dados exclusivamente neste processo seletivo.</p><Button disabled={enviar.isPending} type="submit" className="h-11 bg-[#E83F8F] px-5 font-semibold text-white hover:bg-[#C62F73]">{enviar.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{enviar.isPending ? "Enviando..." : "Enviar candidatura"}</Button></div></form></main></div>;
}

function Field({ label: rotulo, name: nome, required: obrigatorio, type = "text", placeholder: textoExemplo, min, max }: { label: string; name: string; required?: boolean; type?: string; placeholder?: string; min?: string; max?: string }) {
  return <div><Label htmlFor={nome}>{rotulo}{obrigatorio && <span className="text-[#E83F8F]"> *</span>}</Label><Input id={nome} name={nome} required={obrigatorio} type={type} min={min} max={max} placeholder={textoExemplo} className="mt-2 h-10 border-black/[0.1]"/></div>;
}

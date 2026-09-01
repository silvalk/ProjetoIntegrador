import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

type Mode = "login" | "register";

export default function Access() {
  const { isAuthenticated, loading, user } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const login = trpc.auth.localLogin.useMutation();
  const register = trpc.auth.localRegister.useMutation();
  const isPending = login.isPending || register.isPending;
  const error = login.error?.message ?? register.error?.message;

  const navigateAfterAuth = async (role: "admin" | "user") => {
    await utils.auth.me.invalidate();
    const next = sessionStorage.getItem("point-media-login-next");
    sessionStorage.removeItem("point-media-login-next");
    setLocation(next || (role === "admin" ? "/admin" : "/candidaturas"));
  };

  useEffect(() => {
    if (isAuthenticated) void navigateAfterAuth(user?.role ?? "user");
  }, [isAuthenticated, user?.role]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (mode === "login") {
      const result = await login.mutateAsync({ email, password });
      await navigateAfterAuth(result.user.role);
    } else {
      const result = await register.mutateAsync({ name, email, password });
      await navigateAfterAuth(result.user.role);
    }
  };

  return <div className="grid min-h-screen bg-white lg:grid-cols-2"><section className="relative hidden overflow-hidden bg-[#000000] p-10 text-white lg:flex lg:flex-col"><Brand dark /><div className="relative z-10 my-auto max-w-[480px]"><p className="mb-5 text-xs font-bold uppercase tracking-[0.16em] text-[#EAF6AD]">Point Media · banco de talentos</p><h1 className="text-6xl font-semibold leading-[0.98] tracking-[-0.06em]">Chegou a hora de fazer seu trabalho <span className="text-[#E83F8F]">aparecer.</span></h1><p className="mt-7 max-w-md text-base leading-7 text-white/60">Crie seu acesso para cadastrar seu currículo, acompanhar candidaturas e encontrar novas possibilidades.</p><div className="mt-10 grid gap-4">{["Candidatura organizada por vaga", "Acompanhamento transparente do processo", "Currículos tratados com confidencialidade"].map(item => <div key={item} className="flex items-center gap-3 text-sm text-white/78"><CheckCircle2 className="h-4 w-4 text-[#EAF6AD]" />{item}</div>)}</div></div><div className="relative z-10 flex items-center gap-2 text-xs text-white/38">© {new Date().getFullYear()} Point Media. Todos os direitos reservados.</div><div className="absolute -right-32 -top-32 h-[480px] w-[480px] rounded-full border border-[#E83F8F]/30"/><div className="absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#E83F8F]/12 blur-3xl"/></section><section className="flex min-h-screen flex-col p-6 sm:p-10 lg:p-16"><div className="flex items-center justify-between lg:hidden"><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold"><ArrowLeft className="h-4 w-4" /> Voltar</Link><Brand compact /></div><div className="mx-auto flex w-full max-w-[440px] flex-1 items-center"><div className="w-full"><div className="mb-8 lg:hidden"><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E83F8F]">Banco de talentos</p></div><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff0f2] text-[#E83F8F]"><BriefcaseBusiness className="h-5 w-5" /></span><h2 className="mt-6 text-3xl font-semibold tracking-[-0.045em]">{mode === "login" ? "Entre na sua área" : "Crie sua conta"}</h2><p className="mt-2 text-sm leading-6 text-[#7a767e]">{mode === "login" ? "Entre para enviar seu currículo, acompanhar candidaturas ou gerenciar vagas autorizadas." : "Use seu e-mail e uma senha segura para acompanhar suas candidaturas e oportunidades."}</p><div className="mt-7 grid grid-cols-2 rounded-xl bg-[#f4f3f4] p-1"><button type="button" onClick={() => setMode("login")} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${mode === "login" ? "bg-white text-[#000000] shadow-sm" : "text-[#77737b]"}`}>Entrar</button><button type="button" onClick={() => setMode("register")} className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${mode === "register" ? "bg-white text-[#000000] shadow-sm" : "text-[#77737b]"}`}>Criar conta</button></div><form onSubmit={submit} className="mt-6 space-y-4">{mode === "register" && <div className="space-y-2"><Label htmlFor="name">Nome completo</Label><Input id="name" required minLength={2} value={name} onChange={event => setName(event.target.value)} placeholder="Seu nome" className="h-11" /></div>}<div className="space-y-2"><Label htmlFor="email">E-mail</Label><Input id="email" required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="voce@exemplo.com" className="h-11" /></div><div className="space-y-2"><Label htmlFor="password">Senha</Label><Input id="password" required type="password" minLength={mode === "register" ? 8 : 1} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === "register" ? "Pelo menos 8 caracteres" : "Sua senha"} className="h-11" /></div>{error && <p role="alert" className="rounded-xl border border-[#f5c4c9] bg-[#fff5f6] px-3 py-2 text-sm text-[#bb2f3c]">{error}</p>}<Button disabled={loading || isPending} type="submit" className="h-12 w-full bg-[#E83F8F] font-semibold text-white hover:bg-[#C62F73]"><LockKeyhole className="mr-2 h-4 w-4" />{isPending ? "Aguarde..." : mode === "login" ? "Entrar e continuar" : "Criar conta e continuar"}<ArrowRight className="ml-2 h-4 w-4" /></Button></form><div className="mt-6 rounded-2xl border border-black/[0.08] bg-[#fcfcfc] p-4"><div className="flex gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#E83F8F]"/><p className="text-xs leading-5 text-[#7d7981]">Sua senha é protegida antes de ser salva. Em uma instalação nova, a primeira conta criada recebe acesso administrativo.</p></div></div><Link href="/#vagas" className="mt-5 block text-center text-sm font-semibold text-[#C62F73] hover:text-[#b92b39]">Quer conhecer as vagas primeiro?</Link></div></div></section></div>;
}

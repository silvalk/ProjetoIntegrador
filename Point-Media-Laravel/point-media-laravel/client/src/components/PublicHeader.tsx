import { Brand } from "@/components/Brand";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { BriefcaseBusiness, LayoutDashboard, LogIn, LogOut, Menu, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export function PublicHeader() {
  const { user: usuario, isAuthenticated: estaAutenticado, loading: carregando, logout: sair } = useAuth();
  const [aberto, definirAberto] = useState(false);
  const enderecoCandidato = "/perfil";
  async function handleLogout() {
    await sair();
    definirAberto(false);
  }
  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/90 backdrop-blur-xl">
      <div className="container flex h-[74px] items-center justify-between">
        <Brand />
        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação principal">
          <a href="/#sobre" className="text-sm font-medium text-[#6d6c73] transition-colors hover:text-[#000000]">Sobre</a>
          <a href="/#vagas" className="text-sm font-medium text-[#6d6c73] transition-colors hover:text-[#000000]">Vagas</a>
          {estaAutenticado && usuario?.role === "admin" && (
            <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#000000]"><LayoutDashboard className="h-4 w-4" /> Painel</Link>
          )}
          {!carregando && !estaAutenticado && <Link href="/acesso" className="inline-flex h-10 items-center rounded-md border border-black/[0.1] px-4 text-sm font-semibold"><LogIn className="mr-1.5 h-4 w-4" /> Entrar</Link>}
          {estaAutenticado && <Link href="/perfil" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#000000]"><UserRound className="h-4 w-4" /> Perfil</Link>}
          {estaAutenticado && <Button size="sm" variant="outline" onClick={handleLogout} className="h-10 border-black/[0.1] px-3 font-semibold"><LogOut className="mr-1.5 h-4 w-4" /> Sair</Button>}
          <Link href={enderecoCandidato}><Button size="sm" className="h-10 bg-[#E83F8F] px-4 font-semibold text-white hover:bg-[#da2f3e]"><BriefcaseBusiness className="mr-1.5 h-4 w-4" /> Enviar currículo</Button></Link>
        </nav>
        <button onClick={() => definirAberto(!aberto)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#000000] md:hidden" aria-label="Abrir navegação">
          {aberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {aberto && <div className="border-t border-black/[0.06] bg-white px-5 py-4 md:hidden"><nav className="grid gap-2"><a onClick={() => definirAberto(false)} href="/#sobre" className="rounded-lg px-3 py-2 text-sm font-medium">Sobre a Point</a><a onClick={() => definirAberto(false)} href="/#vagas" className="rounded-lg px-3 py-2 text-sm font-medium">Vagas abertas</a>{estaAutenticado && <Link href="/perfil" onClick={() => definirAberto(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold"><UserRound className="mr-2 inline h-4 w-4" />Perfil</Link>}{estaAutenticado && <button onClick={handleLogout} className="rounded-lg px-3 py-2.5 text-left text-sm font-semibold"><LogOut className="mr-2 inline h-4 w-4" />Sair</button>}<Link href={enderecoCandidato} onClick={() => definirAberto(false)} className="rounded-lg bg-[#E83F8F] px-3 py-2.5 text-sm font-semibold text-white">Enviar currículo</Link></nav></div>}
    </header>
  );
}

import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/useMobile";
import { BriefcaseBusiness, Home, LayoutDashboard, LogOut, PanelLeft, Settings, Users, UsersRound } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { LOGO_URL } from './Brand';
import { Button } from "./ui/button";

const itensMenu = [
  { icon: LayoutDashboard, label: "Visão geral", path: "/admin" },
  { icon: BriefcaseBusiness, label: "Vagas", path: "/admin/vagas" },
  { icon: Users, label: "Candidaturas", path: "/admin/candidatos" },
  { icon: UsersRound, label: "Banco de talentos", path: "/admin/talentos" },
  { icon: Settings, label: "Configurações", path: "/admin/configuracoes" },
];

const CHAVE_LARGURA_BARRA_LATERAL = "sidebar-width";
const LARGURA_PADRAO = 280;
const LARGURA_MINIMA = 200;
const LARGURA_MAXIMA = 480;

export default function DashboardLayout({
  children: filhos,
}: {
  children: React.ReactNode;
}) {
  const [larguraBarraLateral, definirLarguraBarraLateral] = useState(() => {
    const valorSalvo = localStorage.getItem(CHAVE_LARGURA_BARRA_LATERAL);
    return valorSalvo ? parseInt(valorSalvo, 10) : LARGURA_PADRAO;
  });
  const { loading: carregando, user: usuario } = useAuth();

  useEffect(() => {
    localStorage.setItem(CHAVE_LARGURA_BARRA_LATERAL, larguraBarraLateral.toString());
  }, [larguraBarraLateral]);

  if (carregando) {
    return <DashboardLayoutSkeleton />
  }

  if (!usuario) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-8 p-8 max-w-md w-full">
          <div className="flex flex-col items-center gap-6">
            <h1 className="text-2xl font-semibold tracking-tight text-center">
              Acesse para continuar
            </h1>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              Esta área exige uma conta com acesso administrativo.
            </p>
          </div>
          <Button onClick={() => window.location.assign("/acesso")} size="lg" className="w-full shadow-lg hover:shadow-xl transition-all">
            Entrar
          </Button>
        </div>
      </div>
    );
  }

  if (usuario.role !== "admin") {
    return <div className="flex min-h-screen items-center justify-center bg-[#f8f8f9] p-6"><div className="max-w-md rounded-2xl border border-black/[0.08] bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold tracking-[-0.04em]">Acesso administrativo necessário</h1><p className="mt-3 text-sm leading-6 text-[#77737b]">Sua conta não tem permissão para visualizar as ferramentas de recrutamento.</p><Button onClick={() => window.location.assign("/")} variant="outline" className="mt-6">Voltar para o site</Button></div></div>;
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": `${larguraBarraLateral}px`,
        } as CSSProperties
      }
    >
      <DashboardLayoutContent setSidebarWidth={definirLarguraBarraLateral}>
        {filhos}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

type DashboardLayoutContentProps = {
  children: React.ReactNode;
  setSidebarWidth: (width: number) => void;
};

function DashboardLayoutContent({
  children: filhos,
  setSidebarWidth: definirLarguraBarraLateral,
}: DashboardLayoutContentProps) {
  const { user: usuario, logout: sair } = useAuth();
  const [localizacao, definirLocalizacao] = useLocation();
  const { state: estado, toggleSidebar: alternarBarraLateral } = useSidebar();
  const estaRecolhida = estado === "collapsed";
  const [estaRedimensionando, definirRedimensionamento] = useState(false);
  const referenciaBarraLateral = useRef<HTMLDivElement>(null);
  const itemMenuAtivo = itensMenu.find(item => item.path === localizacao);
  const estaNoCelular = useIsMobile();

  useEffect(() => {
    if (estaRecolhida) {
      definirRedimensionamento(false);
    }
  }, [estaRecolhida]);

  useEffect(() => {
    const moverMouse = (evento: MouseEvent) => {
      if (!estaRedimensionando) return;

      const posicaoEsquerdaBarra = referenciaBarraLateral.current?.getBoundingClientRect().left ?? 0;
      const novaLargura = evento.clientX - posicaoEsquerdaBarra;
      if (novaLargura >= LARGURA_MINIMA && novaLargura <= LARGURA_MAXIMA) {
        definirLarguraBarraLateral(novaLargura);
      }
    };

    const soltarMouse = () => {
      definirRedimensionamento(false);
    };

    if (estaRedimensionando) {
      document.addEventListener("mousemove", moverMouse);
      document.addEventListener("mouseup", soltarMouse);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }

    return () => {
      document.removeEventListener("mousemove", moverMouse);
      document.removeEventListener("mouseup", soltarMouse);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [estaRedimensionando, definirLarguraBarraLateral]);

  return (
    <>
      <div className="relative" ref={referenciaBarraLateral}>
        <Sidebar
          collapsible="icon"
          className="border-r-0"
          disableTransition={estaRedimensionando}
        >
          <SidebarHeader className="h-[92px] justify-center border-b border-white/[0.08] bg-[#000000]">
            <div className="flex w-full items-center gap-3 px-4 transition-all">
              <button onClick={() => definirLocalizacao("/")} aria-label="Ir para a página inicial" className="flex h-9 w-[132px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white px-2 shadow-sm transition-transform hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E83F8F] group-data-[collapsible=icon]:h-9 group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:px-1"><img src={LOGO_URL} alt="Point Media" className="h-7 w-[120px] max-w-none object-contain group-data-[collapsible=icon]:h-7 group-data-[collapsible=icon]:w-[120px] group-data-[collapsible=icon]:object-cover group-data-[collapsible=icon]:object-left" /></button>
              <button
                onClick={alternarBarraLateral}
                className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E83F8F]"
                aria-label="Alternar navegação"
              >
                      <PanelLeft className="h-4 w-4 text-white/60" />
              </button>
              {!estaRecolhida ? (
                <div className="min-w-0">
                  <span className="block truncate font-semibold tracking-tight text-white">Point Media</span>
                  <small className="mt-0.5 block truncate text-[9px] font-medium tracking-[0.08em] text-white/45">BANCO DE TALENTOS</small>
                </div>
              ) : null}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0 bg-[#000000]">
            <SidebarMenu className="px-3 py-5">
              {itensMenu.map(item => {
                const estaAtivo = localizacao === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                      isActive={estaAtivo}
                      onClick={() => definirLocalizacao(item.path)}
                      tooltip={item.label}
                      className={`h-11 rounded-lg px-3 text-white/68 transition-all hover:bg-white/[0.08] hover:text-white data-[active=true]:bg-[#E83F8F] data-[active=true]:text-white`}
                    >
                      <item.icon
                        className={`h-4 w-4 ${estaAtivo ? "text-white" : ""}`}
                      />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>

          <SidebarFooter className="bg-[#000000] p-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-white hover:bg-white/[0.08] transition-colors group-data-[collapsible=icon]:justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E83F8F]">
                  <Avatar className="h-9 w-9 shrink-0 border-0">
                    <AvatarFallback className="bg-[#E83F8F] text-xs font-semibold text-white">
                      {usuario?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="text-sm font-medium truncate leading-none text-white">
                      {usuario?.name || "-"}
                    </p>
                    <p className="mt-1.5 truncate text-xs text-white/48">
                      {usuario?.email || "-"}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => definirLocalizacao("/")} className="cursor-pointer">
                  <Home className="mr-2 h-4 w-4" />
                  <span>Ver site público</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={sair}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sair</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/20 transition-colors ${estaRecolhida ? "hidden" : ""}`}
          onMouseDown={() => {
            if (estaRecolhida) return;
            definirRedimensionamento(true);
          }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset>
        {estaNoCelular && (
          <div className="flex border-b h-14 items-center justify-between bg-background/95 px-2 backdrop-blur supports-[backdrop-filter]:backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-9 w-9 rounded-lg bg-background" />
              <div className="flex items-center gap-3">
                <div className="flex flex-col gap-1">
                  <span className="tracking-tight text-foreground">
                    {itemMenuAtivo?.label ?? "Menu"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
        <main className="flex-1 bg-[#f8f8f9] p-5 sm:p-8">{filhos}</main>
      </SidebarInset>
    </>
  );
}

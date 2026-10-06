import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export function AdminPageHeader({ eyebrow: supertitulo, title: titulo, description: descricao, action: acao }: { eyebrow?: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div>{supertitulo && <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#E83F8F]">{supertitulo}</p>}<h1 className="mt-1 text-3xl font-semibold tracking-[-0.05em] text-[#242227]">{titulo}</h1><p className="mt-2 max-w-xl text-sm leading-6 text-[#7c7880]">{descricao}</p></div>{acao}</div>;
}

export function AdminAccessDenied() {
  return <div className="flex min-h-[50vh] items-center justify-center"><div className="max-w-md text-center"><h1 className="text-2xl font-semibold">Acesso restrito</h1><p className="mt-3 text-sm leading-6 text-[#79757d]">Este ambiente é exclusivo para pessoas autorizadas a administrar o recrutamento.</p><Link href="/"><Button variant="outline" className="mt-6"><ArrowLeft className="mr-2 h-4 w-4"/>Voltar para o site</Button></Link></div></div>;
}

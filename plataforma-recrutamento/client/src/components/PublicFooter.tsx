import { Brand } from "@/components/Brand";

export function PublicFooter() {
  return <footer className="border-t border-black/[0.08] bg-white py-8"><div className="container flex flex-col gap-5 text-xs text-[#8c8a91] sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><Brand compact /><span>© {new Date().getFullYear()} Point Media. Todos os direitos reservados.</span></div><div className="flex gap-5"><a href="/#sobre" className="hover:text-[#000000]">Sobre</a><a href="mailto:talentos@pointmedia.com.br" className="hover:text-[#000000]">Contato</a><a href="/#privacidade" className="hover:text-[#000000]">Privacidade</a></div></div></footer>;
}

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function FotoPerfil({ nome, foto, className }: { nome: string; foto?: string | null; className?: string }) {
  const iniciais = nome.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]).join("").toUpperCase();
  return (
    <Avatar className={cn("h-12 w-12 rounded-2xl", className)}>
      <AvatarImage src={foto ?? undefined} alt={"Foto de " + nome} className="object-cover" />
      <AvatarFallback className="rounded-[inherit] bg-[#f5eaf2] font-semibold text-[#a53270]">{iniciais || "PM"}</AvatarFallback>
    </Avatar>
  );
}

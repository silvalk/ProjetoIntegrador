import type { ArquivoEnvio } from "@shared/types";

export async function arquivoParaEnvio(arquivo: File): Promise<ArquivoEnvio> {
  const base64 = await new Promise<string>((resolver, rejeitar) => {
    const leitor = new FileReader();
    leitor.onerror = () => rejeitar(new Error("Não foi possível ler o arquivo. Tente selecionar novamente."));
    leitor.onload = () => resolver(String(leitor.result).split(",")[1] ?? "");
    leitor.readAsDataURL(arquivo);
  });
  return { name: arquivo.name, mimeType: arquivo.type, size: arquivo.size, base64 };
}

export const TIPOS_CURRICULO = [
  "application/pdf", "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

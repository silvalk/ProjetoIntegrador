import { useDialogComposition } from "@/components/ui/dialog";
import { useComposition } from "@/hooks/useComposition";
import { cn } from "@/lib/utils";
import * as React from "react";

function Textarea({
  className,
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
  ...props
}: React.ComponentProps<"textarea">) {
  // Obtém o contexto de composição quando o campo está dentro de um diálogo.
  const dialogComposition = useDialogComposition();

  // Controla a composição de texto para métodos de entrada com múltiplos caracteres.
  const {
    onCompositionStart: handleCompositionStart,
    onCompositionEnd: handleCompositionEnd,
    onKeyDown: handleKeyDown,
  } = useComposition<HTMLTextAreaElement>({
    onKeyDown: (e) => {
      // Verifica se a tecla Enter deve ser bloqueada.
      const isComposing = (e.nativeEvent as any).isComposing || dialogComposition.justEndedComposing();

      // Durante a composição de texto ou logo após sua conclusão,
      // evita que Enter execute a ação do formulário.
      // No campo de texto, Shift+Enter continua inserindo uma nova linha.
      if (e.key === "Enter" && !e.shiftKey && isComposing) {
        return;
      }

      // Nos demais casos, executa o tratamento da tecla.
      onKeyDown?.(e);
    },
    onCompositionStart: e => {
      dialogComposition.setComposing(true);
      onCompositionStart?.(e);
    },
    onCompositionEnd: e => {
      // Registra o fim da composição para tratar a tecla Enter corretamente.
      dialogComposition.markCompositionEnd();
      // Adia o encerramento da composição devido à ordem dos eventos no Safari.
      // No Safari, compositionEnd ocorre antes do evento da tecla Escape.
      setTimeout(() => {
        dialogComposition.setComposing(false);
      }, 100);
      onCompositionEnd?.(e);
    },
  });

  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
      onKeyDown={handleKeyDown}
      {...props}
    />
  );
}

export { Textarea };

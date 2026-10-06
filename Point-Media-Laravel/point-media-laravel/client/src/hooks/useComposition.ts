import { useRef } from "react";
import { usePersistFn } from "./usePersistFn";

export interface UseCompositionReturn<
  T extends HTMLInputElement | HTMLTextAreaElement,
> {
  onCompositionStart: React.CompositionEventHandler<T>;
  onCompositionEnd: React.CompositionEventHandler<T>;
  onKeyDown: React.KeyboardEventHandler<T>;
  isComposing: () => boolean;
}

export interface UseCompositionOptions<
  T extends HTMLInputElement | HTMLTextAreaElement,
> {
  onKeyDown?: React.KeyboardEventHandler<T>;
  onCompositionStart?: React.CompositionEventHandler<T>;
  onCompositionEnd?: React.CompositionEventHandler<T>;
}

type TimerResponse = ReturnType<typeof setTimeout>;

export function useComposition<
  T extends HTMLInputElement | HTMLTextAreaElement = HTMLInputElement,
>(opcoes: UseCompositionOptions<T> = {}): UseCompositionReturn<T> {
  const {
    onKeyDown: aoPressionarTeclaOriginal,
    onCompositionStart: aoIniciarComposicaoOriginal,
    onCompositionEnd: aoFinalizarComposicaoOriginal,
  } = opcoes;

  const compondo = useRef(false);
  const temporizador = useRef<TimerResponse | null>(null);
  const temporizadorFinal = useRef<TimerResponse | null>(null);

  const aoIniciarComposicao = usePersistFn((evento: React.CompositionEvent<T>) => {
    if (temporizador.current) {
      clearTimeout(temporizador.current);
      temporizador.current = null;
    }
    if (temporizadorFinal.current) {
      clearTimeout(temporizadorFinal.current);
      temporizadorFinal.current = null;
    }
    compondo.current = true;
    aoIniciarComposicaoOriginal?.(evento);
  });

  const aoFinalizarComposicao = usePersistFn((evento: React.CompositionEvent<T>) => {
    // Usa dois agendamentos para respeitar a ordem dos eventos de composição no Safari.
    temporizador.current = setTimeout(() => {
      temporizadorFinal.current = setTimeout(() => {
        compondo.current = false;
      });
    });
    aoFinalizarComposicaoOriginal?.(evento);
  });

  const aoPressionarTecla = usePersistFn((evento: React.KeyboardEvent<T>) => {
    // Durante a composição, bloqueia a propagação de Escape e Enter, exceto Shift+Enter.
    if (
      compondo.current &&
      (evento.key === "Escape" || (evento.key === "Enter" && !evento.shiftKey))
    ) {
      evento.stopPropagation();
      return;
    }
    aoPressionarTeclaOriginal?.(evento);
  });

  const estaCompondo = usePersistFn(() => {
    return compondo.current;
  });

  return {
    onCompositionStart: aoIniciarComposicao,
    onCompositionEnd: aoFinalizarComposicao,
    onKeyDown: aoPressionarTecla,
    isComposing: estaCompondo,
  };
}

import { useRef } from "react";

type noop = (...argumentos: any[]) => any;

/**
 * Mantém uma referência estável para a função entre renderizações.
 */
export function usePersistFn<T extends noop>(funcao: T) {
  const referenciaFuncao = useRef<T>(funcao);
  referenciaFuncao.current = funcao;

  const funcaoPersistente = useRef<T>(null);
  if (!funcaoPersistente.current) {
    funcaoPersistente.current = function (this: unknown, ...argumentos) {
      return referenciaFuncao.current!.apply(this, argumentos);
    } as T;
  }

  return funcaoPersistente.current!;
}

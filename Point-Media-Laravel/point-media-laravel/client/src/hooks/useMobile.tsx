import * as React from "react";

const LIMITE_TELA_CELULAR = 768;

export function useIsMobile() {
  const [estaNoCelular, definirEstaNoCelular] = React.useState<boolean | undefined>(
    undefined
  );

  React.useEffect(() => {
    const consultaMidia = window.matchMedia(`(max-width: ${LIMITE_TELA_CELULAR - 1}px)`);
    const aoAlterar = () => {
      definirEstaNoCelular(window.innerWidth < LIMITE_TELA_CELULAR);
    };
    consultaMidia.addEventListener("change", aoAlterar);
    definirEstaNoCelular(window.innerWidth < LIMITE_TELA_CELULAR);
    return () => consultaMidia.removeEventListener("change", aoAlterar);
  }, []);

  return !!estaNoCelular;
}

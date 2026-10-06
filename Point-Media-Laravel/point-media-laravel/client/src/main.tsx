import { ApiError } from "@/lib/api";
import { UNAUTHED_ERR_MSG } from "@shared/const";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
const clienteConsultas = new QueryClient({ defaultOptions: { queries: { retry: (quantidade, erro) => !(erro instanceof ApiError && erro.status < 500) && quantidade < 2 } } });
const redirecionarParaAcesso = (erro: unknown) => {
  if (erro instanceof ApiError && erro.message === UNAUTHED_ERR_MSG && window.location.pathname !== "/acesso") {
    sessionStorage.setItem("point-media-login-next", window.location.pathname);
    window.location.assign("/acesso");
  }
};
clienteConsultas.getQueryCache().subscribe(evento => {
  if (evento.type === "updated" && evento.action.type === "error") redirecionarParaAcesso(evento.query.state.error);
});
clienteConsultas.getMutationCache().subscribe(evento => {
  if (evento.type === "updated" && evento.action.type === "error") redirecionarParaAcesso(evento.mutation.state.error);
});
createRoot(document.getElementById("root")!).render(<QueryClientProvider client={clienteConsultas}><App /></QueryClientProvider>);

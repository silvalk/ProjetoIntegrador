import { iniciarAcesso } from "@/const";
import { api, ApiError } from "@/lib/api";
import { useCallback, useEffect } from "react";
type UseAuthOptions = { redirectOnUnauthenticated?: boolean; redirectPath?: string };
export function useAuth(opcoes?: UseAuthOptions) {
  const { redirectOnUnauthenticated: redirecionarSemAutenticacao = false, redirectPath: caminhoRedirecionamento } = opcoes ?? {};
  const utilitarios = api.useUtils();
  const consultaUsuario = api.auth.me.useQuery(undefined, { retry: false, refetchOnWindowFocus: false });
  const mutacaoSaida = api.auth.logout.useMutation();
  const sair = useCallback(async () => {
    try {
      await mutacaoSaida.mutateAsync();
    } catch (erro) {
      if (!(erro instanceof ApiError && erro.status === 401)) throw erro;
    } finally {
      utilitarios.auth.me.setData(undefined, null);
      localStorage.removeItem("recruitment-user-info");
      sessionStorage.removeItem("recruitment-session-cookie");
      await utilitarios.auth.me.invalidate();
    }
  }, [mutacaoSaida, utilitarios]);
  const usuario = consultaUsuario.data ?? null;
  const carregando = consultaUsuario.isLoading || mutacaoSaida.isPending;
  useEffect(() => {
    if (!redirecionarSemAutenticacao || carregando || usuario) return;
    if (caminhoRedirecionamento) {
      if (window.location.pathname !== caminhoRedirecionamento) window.location.assign(caminhoRedirecionamento);
    } else iniciarAcesso();
  }, [redirecionarSemAutenticacao, caminhoRedirecionamento, carregando, usuario]);
  return { user: usuario, loading: carregando, isAuthenticated: Boolean(usuario), error: consultaUsuario.error ?? mutacaoSaida.error, refresh: () => consultaUsuario.refetch(), logout: sair };
}

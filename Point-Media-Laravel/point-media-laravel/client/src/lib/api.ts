import { useMutation, useQuery, useQueryClient, type UseMutationOptions, type UseQueryOptions } from "@tanstack/react-query";
import { useMemo } from "react";
import type { AdminApplication, AdminJob, ApplicationDetail, ApplicationInput, ApplicationRecord, ApplicationStatus, ApplicationSummary, Candidate, PerfilInput, PerfilProfissional, ArquivoEnvio, PaginaTalentos, DetalheTalento, Job, JobInput, Overview, PlatformSettings, User, WorkplaceType } from "@shared/types";
import { UNAUTHED_ERR_MSG } from "@shared/const";

export class ApiError extends Error {
  readonly data: { code: string };
  constructor(mensagem: string, public status: number) {
    super(mensagem);
    this.name = "ApiError";
    this.data = { code: status === 401 ? "UNAUTHORIZED" : String(status) };
  }
}

let promessaCsrf: Promise<string> | null = null;
function obterTokenCsrf(): Promise<string> {
  if (!promessaCsrf) {
    promessaCsrf = fetch("/api/csrf", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(async resposta => {
        if (!resposta.ok) throw new ApiError("Não foi possível iniciar sua sessão.", resposta.status);
        const dados = await resposta.json();
        return dados.token as string;
      }).catch(erro => { promessaCsrf = null; throw erro; });
  }
  return promessaCsrf;
}

const camposDeData = new Set(["createdAt", "updatedAt", "publishedAt", "closedAt", "submittedAt"]);
async function requisitar<T>(url: string, metodo = "GET", entrada?: unknown, tentarNovamente = true, sinal?: AbortSignal): Promise<T> {
  const cabecalhos: Record<string, string> = { Accept: "application/json" };
  if (metodo !== "GET") {
    cabecalhos["Content-Type"] = "application/json";
    cabecalhos["X-CSRF-TOKEN"] = await obterTokenCsrf();
  }
  const resposta = await fetch(url, {
    method: metodo, headers: cabecalhos, credentials: "same-origin", signal: sinal,
    ...(metodo !== "GET" ? { body: JSON.stringify(entrada ?? {}) } : {}),
  });
  if (resposta.status === 419 && tentarNovamente) {
    promessaCsrf = null;
    return requisitar<T>(url, metodo, entrada, false, sinal);
  }
  const textoResposta = await resposta.text();
  let dados: unknown;
  try {
    dados = JSON.parse(textoResposta, (chave, valor) => camposDeData.has(chave) && typeof valor === "string" ? new Date(valor) : valor);
  } catch {
    throw new ApiError("O servidor retornou uma resposta inválida. Verifique se o Laravel está em execução.", resposta.status);
  }
  if (!resposta.ok) {
    const corpoResposta = dados as { message?: string };
    throw new ApiError(resposta.status === 401 && url !== "/api/auth/login" ? UNAUTHED_ERR_MSG : corpoResposta.message ?? "Não foi possível concluir a operação.", resposta.status);
  }
  if (url.startsWith("/api/auth/") && metodo !== "GET") promessaCsrf = null;
  return dados as T;
}

function montarParametros(entrada: object = {}): string {
  const parametros = new URLSearchParams();
  Object.entries(entrada).forEach(([chave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== "") parametros.set(chave, String(valor));
  });
  return parametros.size ? `?${parametros}` : "";
}

type QueryOptions<T> = Omit<UseQueryOptions<T, ApiError>, "queryKey" | "queryFn">;
function consulta<I, O>(chave: string, url: (entrada: I) => string) {
  return {
    useQuery(entrada?: I, opcoes?: QueryOptions<O>) {
      return useQuery<O, ApiError>({
        queryKey: [chave, entrada ?? null],
        queryFn: ({ signal: sinal }) => requisitar<O>(url(entrada as I), "GET", undefined, true, sinal),
        ...opcoes,
      });
    },
  };
}
function criarMutacao<I = void, O = unknown>(metodo: string, url: (entrada: I) => string, conteudo: (entrada: I) => unknown = valor => valor) {
  return {
    useMutation(opcoes?: UseMutationOptions<O, ApiError, I>) {
      return useMutation<O, ApiError, I>({ mutationFn: entrada => requisitar<O>(url(entrada), metodo, conteudo(entrada)), ...opcoes });
    },
  };
}

/** Os componentes mantêm seus hooks, agora ligados exclusivamente à API REST do Laravel. */
export const api = {
  auth: {
    me: consulta<void, User | null>("auth.me", () => "/api/auth/me"),
    localLogin: criarMutacao<{ email: string; password: string }, { user: User }>("POST", () => "/api/auth/login"),
    localRegister: criarMutacao<{ name: string; email: string; password: string }, { user: User }>("POST", () => "/api/auth/register"),
    logout: criarMutacao<void, { success: boolean }>("POST", () => "/api/auth/logout"),
  },
  recruitment: {
    public: {
      settings: consulta<void, PlatformSettings>("public.settings", () => "/api/settings"),
      jobs: consulta<{ search?: string; department?: string; workplaceType?: WorkplaceType }, Job[]>("public.jobs", entrada => "/api/jobs" + montarParametros(entrada)),
      jobBySlug: consulta<{ slug: string }, Job | null>("public.job", entrada => "/api/jobs/" + encodeURIComponent(entrada.slug)),
    },
    profile: {
      get: consulta<void, PerfilProfissional>("profile.me", () => "/api/profile"),
      save: criarMutacao<PerfilInput, PerfilProfissional>("PUT", () => "/api/profile"),
      photo: criarMutacao<{ photo: ArquivoEnvio }, { user: User }>("PUT", () => "/api/profile/photo"),
      removePhoto: criarMutacao<void, { user: User }>("DELETE", () => "/api/profile/photo"),
      resumeUrl: consulta<void, { url: string; name: string }>("profile.resume", () => "/api/profile/resume"),
    },
    applications: {
      submit: criarMutacao<ApplicationInput, { application: ApplicationRecord; notified: boolean }>("POST", () => "/api/applications"),
      mine: consulta<void, ApplicationSummary[]>("applications.mine", () => "/api/applications/mine"),
      profile: consulta<void, { candidate: Candidate; applications: ApplicationSummary[] } | null>("applications.profile", () => "/api/applications/profile"),
      resumeUrl: consulta<{ id: number }, { url: string; name: string }>("applications.resume", entrada => `/api/applications/${entrada.id}/resume`),
    },
    admin: {
      talents: {
        list: consulta<{ search?: string; area?: string; hasResume?: number; page?: number }, PaginaTalentos>("admin.talents", entrada => "/api/admin/talents" + montarParametros(entrada)),
        detail: consulta<{ id: number }, DetalheTalento>("admin.talents.detail", entrada => `/api/admin/talents/${entrada.id}`),
        resumeUrl: consulta<{ id: number }, { url: string; name: string }>("admin.talents.resume", entrada => `/api/admin/talents/${entrada.id}/resume`),
        assign: criarMutacao<{ id: number; jobId: number; note?: string }, ApplicationDetail>("POST", entrada => `/api/admin/talents/${entrada.id}/assign`, entrada => ({ jobId: entrada.jobId, note: entrada.note })),
      },
      overview: consulta<void, Overview>("admin.overview", () => "/api/admin/overview"),
      jobs: {
        list: consulta<void, AdminJob[]>("admin.jobs", () => "/api/admin/jobs"),
        byId: consulta<{ id: number }, Job>("admin.job", entrada => `/api/admin/jobs/${entrada.id}`),
        create: criarMutacao<JobInput, Job>("POST", () => "/api/admin/jobs"),
        update: criarMutacao<{ id: number; data: JobInput }, Job>("PUT", entrada => `/api/admin/jobs/${entrada.id}`, entrada => entrada.data),
      },
      applications: {
        list: consulta<{ search?: string; status?: ApplicationStatus; jobId?: number }, AdminApplication[]>("admin.applications", entrada => "/api/admin/applications" + montarParametros(entrada)),
        detail: consulta<{ id: number }, ApplicationDetail | null>("admin.application", entrada => `/api/admin/applications/${entrada.id}`),
        updateStatus: criarMutacao<{ applicationId: number; status: ApplicationStatus; note?: string }, ApplicationDetail>("PATCH", entrada => `/api/admin/applications/${entrada.applicationId}/status`, entrada => ({ status: entrada.status, note: entrada.note })),
        resumeUrl: consulta<{ id: number }, { url: string; name: string }>("admin.resume", entrada => `/api/admin/applications/${entrada.id}/resume`),
      },
      settings: {
        get: consulta<void, PlatformSettings>("admin.settings", () => "/api/admin/settings"),
        save: criarMutacao<PlatformSettings, PlatformSettings>("PUT", () => "/api/admin/settings"),
      },
    },
  },
  useUtils() {
    const cliente = useQueryClient();
    return useMemo(() => ({ auth: { me: {
      setData(_entrada: undefined, usuario: User | null) {
        cliente.setQueryData(["auth.me", null], usuario);
        if (!usuario) cliente.removeQueries({ predicate: consulta => /^(admin\.|applications\.|profile\.)/.test(String(consulta.queryKey[0])) });
      },
      invalidate: () => cliente.invalidateQueries({ queryKey: ["auth.me"] }),
    } } }), [cliente]);
  },
};

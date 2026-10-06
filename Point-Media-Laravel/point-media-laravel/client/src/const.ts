/** Encaminha à tela local de acesso, preservando o destino após o login. */
export const iniciarAcesso = () => {
  if (window.location.pathname !== "/acesso") sessionStorage.setItem("point-media-login-next", window.location.pathname);
  window.location.assign("/acesso");
};

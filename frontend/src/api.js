const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const TOKEN_KEY = 'tcc26_token';

export function salvarToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function limparToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function api(path, { body, headers = {}, ...options } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error('Não foi possível conectar à API. Verifique se o servidor está em execução e se VITE_API_URL está correto.');
  }

  const text = await response.text();
  let resultado = null;
  if (text) {
    try { resultado = JSON.parse(text); }
    catch { resultado = { error: text }; }
  }
  if (response.ok && (!resultado || typeof resultado !== 'object' || Array.isArray(resultado))) {
    throw new Error('A API respondeu em um formato inesperado. Confira se o backend está rodando na porta 3000 e se Vite está encaminhando /api.');
  }
  if (response.ok && typeof resultado.error === 'string' && /<!doctype html|<html[\s>]/i.test(resultado.error)) {
    throw new Error('A chamada /api foi respondida pelo frontend, não pelo backend. Reinicie o Vite com o proxy de desenvolvimento e confirme que a API está ativa na porta 3000.');
  }
  if (!response.ok) {
    const detalhes = resultado?.details?.map((item) => `${item.field}: ${item.message}`).join(' · ');
    const erroApi = resultado?.error;
    const mensagemApi = typeof erroApi === 'string' ? erroApi : erroApi?.message;
    const mensagem = detalhes ? `${mensagemApi || 'Dados inválidos.'} ${detalhes}` : (mensagemApi || `Erro HTTP ${response.status}`);
    const erro = new Error(mensagem);
    erro.status = response.status;
    throw erro;
  }
  return resultado;
}

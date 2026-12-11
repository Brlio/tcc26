import jwt from 'jsonwebtoken';
import { httpError } from '../http-error.js';
import { buscarUsuarioPorId } from '../repository/usuario.repository.js';

// Confere só a assinatura e a validade do token.
export function verificarToken(req, res, next) {
  if (!process.env.JWT_SECRET) {
    return next(httpError(500, 'JWT_SECRET não está configurado no servidor.'));
  }
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next(httpError(401, 'Token não fornecido.'));
  }
  const parts = authHeader.split(' ');
  if (parts.length !== 2) {
    return next(httpError(401, 'Erro no token.'));
  }
  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) {
    return next(httpError(401, 'Token mal formatado.'));
  }
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return next(httpError(401, 'Token inválido.'));
    }
    req.usuario = decoded;
    return next();
  });
}

// Confere no banco se a conta ainda está ativa e usa o perfil atual
// (um usuário inativado ou rebaixado perde o acesso na hora).
export async function exigirUsuarioAtivo(req, res, next) {
  try {
    const usuario = await buscarUsuarioPorId(req.usuario.id);
    if (!usuario || !usuario.ativo) {
      return next(httpError(401, 'Sua sessão expirou ou foi desativada. Entre novamente.'));
    }
    req.usuario = { ...req.usuario, perfil: usuario.perfil };
    return next();
  } catch (err) {
    return next(err);
  }
}

export const autenticar = [verificarToken, exigirUsuarioAtivo];

export function apenasAdmin(req, res, next) {
  if (req.usuario?.perfil !== 'admin') {
    return next(httpError(403, 'Acesso negado. Apenas administradores.'));
  }
  return next();
}

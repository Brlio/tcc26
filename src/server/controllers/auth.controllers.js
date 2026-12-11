import { z } from 'zod';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { buscarUsuarioPorEmail, buscarUsuarioPorId } from '../repository/usuario.repository.js';
import { httpError } from '../http-error.js';

const loginSchema = z.object({
  email: z.string().email(),
  senha: z.string().min(1),
});

function usuarioPublico(usuario) {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil };
}

export async function login(req, res, next) {
  try {
    const dados = loginSchema.parse(req.body);
    const usuario = await buscarUsuarioPorEmail(dados.email.trim().toLowerCase());
    if (!usuario || !usuario.ativo) {
      throw httpError(401, 'Credenciais inválidas.');
    }
    const senhaValida = await bcrypt.compare(dados.senha, usuario.senhaHash);
    if (!senhaValida) {
      throw httpError(401, 'Credenciais inválidas.');
    }
    if (!process.env.JWT_SECRET) throw httpError(500, 'JWT_SECRET não está configurado no servidor.');
    const token = jwt.sign({ id: usuario.id, perfil: usuario.perfil }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });
    res.json({
      token,
      tokenType: 'Bearer',
      usuario: usuarioPublico(usuario),
    });
  } catch (err) {
    next(err);
  }
}

export async function me(req, res, next) {
  try {
    const usuario = await buscarUsuarioPorId(req.usuario.id);
    if (!usuario || !usuario.ativo) throw httpError(401, 'Sua sessão expirou ou foi desativada. Entre novamente.');
    res.json({ usuario: usuarioPublico(usuario) });
  } catch (err) {
    next(err);
  }
}

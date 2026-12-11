import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { errorHandler } from '../src/server/middleware/error.middleware.js';
import { verificarToken as autenticar } from '../src/server/middleware/auth.middleware.js';

function respostaFalsa() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test('erros de validação retornam HTTP 400 com detalhes legíveis', () => {
  const resultado = z.object({ nome: z.string().min(2) }).safeParse({ nome: '' });
  const res = respostaFalsa();
  errorHandler(resultado.error, {}, res, () => {});
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.error, 'Verifique os dados informados.');
  assert.equal(res.body.details[0].field, 'nome');
});

test('conflitos de unicidade do banco retornam HTTP 409 sem vazar detalhes internos', () => {
  const res = respostaFalsa();
  errorHandler({ code: '23505', message: 'constraint detail' }, {}, res, () => {});
  assert.equal(res.statusCode, 409);
  assert.equal(res.body.error, 'Já existe um registro com esses dados.');
});

test('autenticação falha com mensagem segura se JWT_SECRET estiver ausente', () => {
  const anterior = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  let erro;
  autenticar({ headers: {} }, {}, (recebido) => { erro = recebido; });
  assert.equal(erro?.statusCode, 500);
  assert.match(erro?.message || '', /JWT_SECRET/);
  if (anterior !== undefined) process.env.JWT_SECRET = anterior;
});

test('autenticação aceita token Bearer válido e anexa o usuário à requisição', async () => {
  const anterior = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'teste-local-segredo-longo-e-nao-reutilizar';
  const token = jwt.sign({ id: 'usuario-teste', perfil: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1m' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  await new Promise((resolve, reject) => {
    autenticar(req, {}, (err) => err ? reject(err) : resolve());
  });
  assert.equal(req.usuario.id, 'usuario-teste');
  assert.equal(req.usuario.perfil, 'admin');
  if (anterior !== undefined) process.env.JWT_SECRET = anterior;
  else delete process.env.JWT_SECRET;
});

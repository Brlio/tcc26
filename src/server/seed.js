import bcrypt from 'bcryptjs';
import { sql } from 'drizzle-orm';
import { db } from '../DB/connection.js';
import { usuariosTable } from '../DB/schemas/usuario.js';

// Cria o administrador inicial (ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD) se ele ainda não existir.
export async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  const email = ADMIN_EMAIL?.trim().toLowerCase();
  const definidos = [ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD].filter(Boolean).length;
  if (definidos === 0) {
    console.log('[Seed] Seed de administrador ignorado; use uma conta existente.');
    return;
  }
  if (definidos !== 3) {
    throw new Error('Defina ADMIN_NAME, ADMIN_EMAIL e ADMIN_PASSWORD.');
  }

  const [existente] = await db
    .select()
    .from(usuariosTable)
    .where(sql`lower(${usuariosTable.email}) = ${email}`)
    .limit(1);

  if (!existente) {
    const senhaHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await db.insert(usuariosTable).values({
      nome: ADMIN_NAME,
      email,
      senhaHash,
      perfil: 'admin',
      ativo: true,
    });
    console.log(`[Seed] Administrador ${email} criado com sucesso.`);
  }
}

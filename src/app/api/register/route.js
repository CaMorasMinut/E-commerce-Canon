import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { serialize } from 'cookie';

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;

    console.log('[api/register] Incoming register request for:', email);

    if (!email || !password) {
      return new Response(JSON.stringify({ error: 'Email y password requeridos' }), { status: 400 });
    }

    let existing;
    try {
      existing = await prisma.user.findUnique({ where: { email } });
    } catch (dbErr) {
      console.error('[api/register] Error querying DB for existing user:', dbErr);
      throw dbErr;
    }
    if (existing) {
      return new Response(JSON.stringify({ error: 'El usuario ya existe' }), { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);

    let user;
    try {
      user = await prisma.user.create({
        data: {
          email,
          password: hashed,
        },
      });
    } catch (dbErr) {
      console.error('[api/register] Error creating user in DB:', dbErr);
      throw dbErr;
    }

    const { password: _p, ...safe } = user;

    // Generar token y establecer cookie para auto-login tras registro
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: '7d' }
    );

    const cookie = serialize('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return new Response(JSON.stringify({ user: safe }), {
      status: 201,
      headers: { 'Set-Cookie': cookie, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Register error', err && err.stack ? err.stack : err);
    const message = process.env.NODE_ENV === 'production' ? 'Error del servidor' : (err && err.message ? err.message : String(err));
    return new Response(JSON.stringify({ error: message }), { status: 500 });
  }
}

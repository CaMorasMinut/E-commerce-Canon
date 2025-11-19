import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { parse } from 'cookie';

export async function GET(req) {
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    const cookies = parse(cookieHeader || '');
    const token = cookies.token;

    if (!token) {
      return new Response(JSON.stringify({ authenticated: false }), { status: 401 });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    } catch (err) {
      return new Response(JSON.stringify({ authenticated: false }), { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    if (!user) return new Response(JSON.stringify({ authenticated: false }), { status: 401 });

    const { password: _p, ...safe } = user;
    return new Response(JSON.stringify({ authenticated: true, user: safe }), { status: 200 });
  } catch (err) {
    console.error('Auth verify error', err);
    return new Response(JSON.stringify({ authenticated: false }), { status: 500 });
  }
}

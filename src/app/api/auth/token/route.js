import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import jwt from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
import { auth, getAuthDb } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });

    if (!session?.user) {
      return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    const secret = process.env.JWT_SECRET || process.env.BETTER_AUTH_SECRET;
    if (!secret) {
      return NextResponse.json({ message: 'JWT secret missing' }, { status: 500 });
    }

    let user = session.user;
    const db = getAuthDb();
    if (db) {
      const col = db.collection('users');
      const queries = [{ _id: session.user.id }, { id: session.user.id }];
      if (ObjectId.isValid(session.user.id)) {
        queries.unshift({ _id: new ObjectId(session.user.id) });
      }
      const doc = await col.findOne({ $or: queries });
      if (doc) {
        user = {
          id: doc._id.toString(),
          name: doc.name,
          email: doc.email,
          phone: doc.phone || '',
          image: doc.image || '',
          role: doc.role || 'customer',
          isActive: doc.isActive !== false,
          address: doc.address || '',
          city: doc.city || '',
        };
      }
    }

    if (user.isActive === false) {
      return NextResponse.json(
        {
          message: 'Your account has been deactivated by an administrator.',
          code: 'ACCOUNT_DEACTIVATED',
        },
        { status: 403 }
      );
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role || 'customer' },
      secret,
      { expiresIn: '7d' }
    );

    return NextResponse.json({ token, user });
  } catch (err) {
    console.error('JWT bridge error:', err);
    return NextResponse.json({ message: 'Failed to issue token' }, { status: 500 });
  }
}

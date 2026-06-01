import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    // Special bypass for admin account as present in original server.php
    if (username === 'admin' && password === 'admin') {
      const adminToken = signToken({
        id: 'admin_id',
        username: 'admin',
        email: 'admin@jewelers.com',
        role: 'admin',
      });

      const response = NextResponse.json({
        message: 'Login completed!',
        user: { username: 'admin', email: 'admin@jewelers.com', role: 'admin' },
      });

      // Set cookie
      response.cookies.set('token', adminToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24, // 1 day
        sameSite: 'lax',
      });

      return response;
    }

    await connectToDatabase();

    const user = await User.findOne({ username });

    if (!user) {
      return NextResponse.json(
        { error: 'Wrong username/password combination' },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);

    if (!isMatch) {
      return NextResponse.json(
        { error: 'Wrong username/password combination' },
        { status: 400 }
      );
    }

    const token = signToken({
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      message: 'Login completed!',
      user: { username: user.username, email: user.email, role: user.role },
    });

    // Set cookie
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 day
      sameSite: 'lax',
    });

    return response;
  } catch (error: any) {
    console.error('Login API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

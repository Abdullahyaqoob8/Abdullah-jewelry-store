import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Supplier from '@/models/Supplier';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      const supplier = await Supplier.findOne({ Sid: parseInt(id) });
      return NextResponse.json({ supplier }, { status: 200 });
    }

    const suppliers = await Supplier.find({}).sort({ Sid: 1 });
    return NextResponse.json({ suppliers, count: suppliers.length }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const existing = await Supplier.findOne({ Sid: body.Sid });
    if (existing) {
      return NextResponse.json({ error: 'Supplier ID already exists' }, { status: 400 });
    }
    const supplier = await Supplier.create(body);
    return NextResponse.json({ message: 'Supplier inserted!', supplier }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

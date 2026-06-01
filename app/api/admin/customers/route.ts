import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Customer from '@/models/Customer';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      const customer = await Customer.findOne({ Cid: id });
      return NextResponse.json({ customer }, { status: 200 });
    }

    const customers = await Customer.find({}).sort({ dateAdded: -1 });
    return NextResponse.json({ customers, count: customers.length }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const existing = await Customer.findOne({ Cid: body.Cid });
    if (existing) {
      return NextResponse.json({ error: 'Customer already exists' }, { status: 400 });
    }
    const customer = await Customer.create(body);
    return NextResponse.json({ message: 'Customer inserted!', customer }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

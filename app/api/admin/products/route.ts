import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Product from '@/models/Product';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      const product = await Product.findOne({ Iid: parseInt(id) });
      return NextResponse.json({ product }, { status: 200 });
    }

    const products = await Product.find({}).sort({ Iid: 1 });
    return NextResponse.json({ products, count: products.length }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const existing = await Product.findOne({ Iid: body.Iid });
    if (existing) {
      return NextResponse.json({ error: 'Item with this ID already exists' }, { status: 400 });
    }
    const product = await Product.create(body);
    return NextResponse.json({ message: 'Item inserted!', product }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

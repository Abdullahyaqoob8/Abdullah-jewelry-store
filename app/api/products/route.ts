import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Product from '@/models/Product';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    
    // Sort products by custom Iid ASC
    const products = await Product.find({}).sort({ Iid: 1 });
    
    return NextResponse.json({ products }, { status: 200 });
  } catch (error: any) {
    console.error('Products API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

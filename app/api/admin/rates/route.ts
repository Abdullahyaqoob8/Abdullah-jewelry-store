import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import MetalRate from '@/models/MetalRate';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    let rates = await MetalRate.findOne({ id: 1 });
    if (!rates) {
      rates = await MetalRate.create({ id: 1, gold: 6200, silver: 75, platinum: 3200 });
    }
    return NextResponse.json({ rates }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const { gold, silver, platinum } = await req.json();
    
    const rates = await MetalRate.findOneAndUpdate(
      { id: 1 },
      { gold, silver, platinum, lastUpdated: new Date() },
      { new: true, upsert: true }
    );
    
    return NextResponse.json({ message: 'Rates updated successfully!', rates }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

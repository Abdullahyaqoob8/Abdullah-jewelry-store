import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Invoice from '@/models/Invoice';
import Product from '@/models/Product';
import Customer from '@/models/Customer';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      const invoice = await Invoice.findOne({ Bid: parseInt(id) });
      return NextResponse.json({ invoice }, { status: 200 });
    }

    const invoices = await Invoice.find({}).sort({ Bdate: -1 });
    return NextResponse.json({ invoices, count: invoices.length }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const {
      Bid,
      Bdate,
      Bcid,
      customerName,
      customerAddress,
      customerPhone,
      items,
      totalAmount,
    } = body;

    // Check if invoice ID exists
    const existing = await Invoice.findOne({ Bid });
    if (existing) {
      return NextResponse.json({ error: 'Invoice ID already exists' }, { status: 400 });
    }

    // 1. Check or Create Customer
    let customer = await Customer.findOne({ Cid: Bcid });
    if (!customer) {
      customer = await Customer.create({
        Cid: Bcid,
        name: customerName,
        address: customerAddress,
        phone: customerPhone,
        dateAdded: Bdate || new Date(),
      });
    }

    // 2. Adjust product stock
    for (const item of items) {
      await Product.findOneAndUpdate(
        { Iid: item.Iid },
        { $inc: { stock: -1 } } // Decrement stock by 1 per item bought
      );
    }

    // 3. Create Invoice
    const invoice = await Invoice.create({
      Bid,
      Bdate: Bdate || new Date(),
      Bcid,
      customerName,
      customerAddress,
      customerPhone,
      items,
      totalAmount,
    });

    return NextResponse.json({ message: 'Bill Created!', invoice }, { status: 201 });
  } catch (error: any) {
    console.error('Invoice Creation Error:', error);
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

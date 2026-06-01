import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';

interface CheckoutItem {
  product: {
    Iid: number;
    category: string;
    type: string;
    weight: number;
    image?: string;
    price: number;
    makingCharges: number;
  };
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { billing, payment, items } = body as {
      billing?: {
        fname?: string;
        email?: string;
        address?: string;
        city?: string;
        state?: string;
        zip?: string;
      };
      payment?: {
        cardname?: string;
        cardnumber?: string;
      };
      items?: CheckoutItem[];
    };

    if (!billing?.fname || !billing.email || !billing.address || !billing.city || !billing.state || !billing.zip) {
      return NextResponse.json({ error: 'Billing details are required' }, { status: 400 });
    }

    if (!payment?.cardname || !payment.cardnumber) {
      return NextResponse.json({ error: 'Payment details are required' }, { status: 400 });
    }

    if (!items?.length) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const orderItems = items.map((item) => {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const price = Number(item.product.price) || 0;
      const makingCharges = Number(item.product.makingCharges) || 0;

      return {
        Iid: item.product.Iid,
        category: item.product.category,
        type: item.product.type,
        weight: Number(item.product.weight) || 0,
        image: item.product.image || 'default.jpg',
        price,
        makingCharges,
        quantity,
        lineTotal: (price + makingCharges) * quantity,
      };
    });

    const totalAmount = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const orderNumber = `ORD-${Date.now()}`;
    const paymentDigits = payment.cardnumber.replace(/\D/g, '');

    const order = await Order.create({
      orderNumber,
      customerName: billing.fname,
      customerEmail: billing.email,
      customerAddress: billing.address,
      customerCity: billing.city,
      customerState: billing.state,
      customerZip: billing.zip,
      paymentName: payment.cardname,
      paymentLast4: paymentDigits.slice(-4) || '0000',
      items: orderItems,
      totalAmount,
      status: 'pending',
    });

    for (const item of orderItems) {
      await Product.findOneAndUpdate(
        { Iid: item.Iid },
        { $inc: { stock: -item.quantity } }
      );
    }

    return NextResponse.json({ message: 'Order placed successfully', order }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

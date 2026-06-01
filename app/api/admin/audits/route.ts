import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import UserRegistrationAudit from '@/models/UserRegistrationAudit';
import ContactMessage from '@/models/ContactMessage';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    
    // Fetch audits and messages
    const registrationAudits = await UserRegistrationAudit.find({}).sort({ registration_time: -1 }).limit(100);
    const contactMessages = await ContactMessage.find({}).sort({ dateReceived: -1 }).limit(100);

    return NextResponse.json({
      registrationAudits,
      contactMessages,
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Server Error' }, { status: 500 });
  }
}

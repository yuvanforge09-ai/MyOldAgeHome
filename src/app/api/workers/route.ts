import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Worker } from '@/lib/models/Worker';

export const dynamic = "force-dynamic";

export async function GET() {
  await dbConnect();
  try {
    const workers = await Worker.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: workers });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch workers' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  await dbConnect();
  try {
    const body = await req.json();
    const worker = await Worker.create(body);
    return NextResponse.json({ success: true, data: worker }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to create worker' }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { StockItem } from "@/lib/models/StockItem";

export const dynamic = "force-dynamic";

export async function GET() {
  await dbConnect();
  try {
    const stockItems = await StockItem.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: stockItems });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Failed to fetch stock items" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  await dbConnect();
  try {
    const body = await req.json();
    const { name, quantity } = body;
    if (!name || quantity === undefined) {
       return NextResponse.json({ success: false, error: "Name and quantity are required" }, { status: 400 });
    }
    const item = await StockItem.create({ name, quantity });
    return NextResponse.json({ success: true, data: item }, { status: 201 });
  } catch (error: any) {
    // Handle duplicate keys or validation errors
    if (error.code === 11000) {
       return NextResponse.json({ success: false, error: "Item with this name already exists" }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: error.message || "Failed to create stock item" }, { status: 500 });
  }
}

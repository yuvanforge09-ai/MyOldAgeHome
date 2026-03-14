import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { StockItem } from "@/lib/models/StockItem";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request, props: { params: Promise<{ id: string }> }) {
  await dbConnect();
  try {
    const { id } = await props.params;
    const body = await req.json();
    const { quantity } = body;
    
    if (quantity === undefined) {
      return NextResponse.json({ success: false, error: "Quantity is required" }, { status: 400 });
    }

    const item = await StockItem.findById(id);
    if (!item) {
      return NextResponse.json({ success: false, error: "Stock item not found" }, { status: 404 });
    }

    // Usually "increase quantity by X" or just "set to X". 
    // The prompt says "Add Stock button to increase quantity later by typing a number". 
    // Let's implement this as adding to the existing quantity.
    item.quantity += Number(quantity);
    await item.save();

    return NextResponse.json({ success: true, data: item });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || "Failed to update stock" }, { status: 500 });
  }
}

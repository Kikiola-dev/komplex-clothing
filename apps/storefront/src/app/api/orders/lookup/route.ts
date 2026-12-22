
import { NextResponse } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/server";

const ORDER_NUMBER_REGEX = /^KPX-[A-F0-9]{12}$/i;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function isValidText(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid order lookup information." },
        { status: 400 },
      );
    }

    const orderNumber =
      typeof body.orderNumber === "string"
        ? body.orderNumber.trim()
        : "";

    const email =
      typeof body.email === "string" ? body.email.trim() : "";

    if (
      !ORDER_NUMBER_REGEX.test(orderNumber) ||
      !isValidText(email, 254) ||
      !EMAIL_REGEX.test(email)
    ) {
      return NextResponse.json(
        {
          error:
            "Please provide a valid order reference and email address.",
        },
        { status: 400 },
      );
    }

    const { data, error } = await supabaseAdmin
      .from("orders")
      .select(`
        id,
        order_number,
        first_name,
        last_name,
        email,
        delivery_address,
        delivery_city,
        delivery_state,
        subtotal,
        delivery_fee,
        total,
        payment_status,
        order_status,
        created_at,
        items:order_items (
          id,
          product_name,
          size,
          color_name,
          unit_price,
          quantity,
          line_total
        )
      `)
      .eq("order_number", orderNumber)
      .ilike("email", email)
      .maybeSingle();

    if (error) {
      console.error("Order retrieval failed:", error.message);

      return NextResponse.json(
        { error: "We couldn't retrieve this order. Please try again." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          error:
            "We couldn't find an order matching those details. Please check your order reference and email.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      order: {
        orderId: data.id,
        orderNumber: data.order_number,
        customer: {
          firstName: data.first_name,
          lastName: data.last_name,
          email: data.email,
          address: data.delivery_address,
          city: data.delivery_city,
          state: data.delivery_state,
        },
        subtotal: data.subtotal,
        deliveryFee: data.delivery_fee,
        total: data.total,
        paymentStatus: data.payment_status,
        orderStatus: data.order_status,
        createdAt: data.created_at,
        items: data.items ?? [],
      },
    });
  } catch (error) {
    console.error("Order lookup API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving your order." },
      { status: 500 },
    );
  }
}

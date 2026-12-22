
import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/auth-server";
import { supabaseAdmin } from "@/lib/supabase/server";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ORDER_NUMBER_REGEX = /^KPX-[A-F0-9]{12}$/i;

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function isValidText(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  );
}

// Create a new order for an authenticated customer.
export async function POST(request: Request) {
  try {
    // Verify the customer's Supabase session on the server.
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in before placing your order." },
        { status: 401 },
      );
    }

    if (!user.email || !EMAIL_REGEX.test(user.email)) {
      return NextResponse.json(
        { error: "Your account must have a valid email address." },
        { status: 400 },
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid order information." },
        { status: 400 },
      );
    }

    const {
      firstName,
      lastName,
      phone,
      deliveryAddress,
      deliveryCity,
      deliveryState,
      items,
    } = body;

    if (
      !isValidText(firstName, 100) ||
      !isValidText(lastName, 100) ||
      !isValidText(phone, 30) ||
      !isValidText(deliveryAddress, 500) ||
      !isValidText(deliveryCity, 100) ||
      !isValidText(deliveryState, 100)
    ) {
      return NextResponse.json(
        { error: "Please provide valid customer and delivery details." },
        { status: 400 },
      );
    }

    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return NextResponse.json(
        { error: "Your shopping bag is empty or contains too many items." },
        { status: 400 },
      );
    }

    const validItems = items.every(
      (item) =>
        item &&
        typeof item === "object" &&
        typeof item.variantId === "string" &&
        UUID_REGEX.test(item.variantId) &&
        Number.isInteger(item.quantity) &&
        item.quantity >= 1 &&
        item.quantity <= 100,
    );

    if (!validItems) {
      return NextResponse.json(
        { error: "One or more shopping bag items are invalid." },
        { status: 400 },
      );
    }

    const variantIds = items.map((item) => item.variantId.toLowerCase());

    if (new Set(variantIds).size !== variantIds.length) {
      return NextResponse.json(
        { error: "Your shopping bag contains duplicate product variants." },
        { status: 400 },
      );
    }

    const orderItems = items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    }));

    const { data, error } = await supabaseAdmin.rpc(
      "create_customer_order",
      {
        p_customer_id: user.id,
        p_first_name: firstName.trim(),
        p_last_name: lastName.trim(),
        p_email: user.email.trim(),
        p_phone: phone.trim(),
        p_delivery_address: deliveryAddress.trim(),
        p_delivery_city: deliveryCity.trim(),
        p_delivery_state: deliveryState.trim(),
        p_items: orderItems,
      },
    );

    if (error) {
      console.error("Order creation failed:", error.message);

      const knownErrors = [
        "A selected product is unavailable.",
        "Your cart contains duplicate product variants.",
        "One or more cart items are invalid.",
        "Your cart is empty or contains too many items.",
      ];

      const stockError = error.message.startsWith("Insufficient stock");

      const message =
        knownErrors.includes(error.message) || stockError
          ? error.message
          : "We couldn't place your order. Please try again.";

      return NextResponse.json({ error: message }, { status: 400 });
    }

    if (!data) {
      return NextResponse.json(
        { error: "We couldn't confirm your order. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        message: "Your order was placed successfully.",
        order: data,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Order API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while placing your order." },
      { status: 500 },
    );
  }
}

// Retrieve an existing order using its reference and checkout email.
// Retained for historical guest orders.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const orderNumber = searchParams.get("orderNumber")?.trim() ?? "";
    const email = searchParams.get("email")?.trim() ?? "";

    if (
      !ORDER_NUMBER_REGEX.test(orderNumber) ||
      !isValidText(email, 254) ||
      !EMAIL_REGEX.test(email)
    ) {
      return NextResponse.json(
        { error: "Please provide a valid order reference and email address." },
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
    console.error("Order retrieval API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while retrieving your order." },
      { status: 500 },
    );
  }
}

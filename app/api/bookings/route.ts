import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type BookingPayload = {
  formType?: unknown;
  data?: unknown;
};

export async function POST(request: Request) {
  let payload: BookingPayload;
  try {
    payload = await request.json() as BookingPayload;
  } catch {
    return Response.json({ error: "The submitted form data is invalid." }, { status: 400 });
  }

  if (payload.formType !== "customer" && payload.formType !== "associate") {
    return Response.json({ error: "Choose a valid form type." }, { status: 400 });
  }
  if (!payload.data || typeof payload.data !== "object" || Array.isArray(payload.data)) {
    return Response.json({ error: "The submitted form data is incomplete." }, { status: 400 });
  }

  const data = payload.data as Record<string, unknown>;
  const requiredFields = payload.formType === "customer"
    ? ["fullName", "mobileNumber", "dateOfBirth", "gender", "maritalStatus", "profession", "guardianName", "currentAddress", "city", "district", "state", "pinCode", "panNumber", "projectName", "bookingType", "basicPrice", "bookingAmount", "paymentMode", "transactionId", "transactionDate", "declarationTruth", "declarationTerms"]
    : ["fullName", "mobileNumber", "applicationDate", "proposedRank", "dateOfBirth", "gender", "maritalStatus", "profession", "guardianName", "currentAddress", "city", "district", "state", "pinCode", "panNumber", "aadhaarNumber", "bookingFor", "projectName", "plotNo", "plotValue", "bookingAmount", "paymentMode", "transactionId", "declarationTruth"];
  if (requiredFields.some((field) => !data[field])) {
    return Response.json({ error: "Please complete all required fields and declarations." }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    return Response.json({ error: "Booking storage is not configured yet. Add the Supabase URL and publishable key to the environment." }, { status: 503 });
  }

  const createdAt = new Date().toISOString();
  const bookingNumber = `SG-BK-${randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
  try {
    const supabase = createClient(supabaseUrl, publishableKey, {
      auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    });
    const { error } = await supabase.from("bookings").insert({
      booking_number: bookingNumber,
      form_type: payload.formType,
      form_data: data,
      created_at: createdAt,
    });
    if (error) {
      console.error("Supabase booking insert failed:", error.code, error.message);
      if (error.code === "PGRST205") {
        return Response.json({ error: "Supabase cannot see public.bookings. Run supabase/schema.sql in the Supabase SQL Editor, then try again." }, { status: 503 });
      }
      if (error.code === "42501" || error.message.toLowerCase().includes("row-level security")) {
        return Response.json({ error: "Supabase blocked this insert. Run the latest supabase/schema.sql so the booking insert policy is installed." }, { status: 403 });
      }
      return Response.json({ error: "We could not save your application. Please check the Supabase table setup and try again." }, { status: 502 });
    }
    return Response.json({ booking: { id: bookingNumber, formType: payload.formType, data, createdAt } }, { status: 201 });
  } catch (error) {
    console.error("Supabase booking request failed:", error);
    return Response.json({ error: "We could not reach the booking database. Please try again." }, { status: 502 });
  }
}

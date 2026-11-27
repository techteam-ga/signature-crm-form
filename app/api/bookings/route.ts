import { randomUUID } from "node:crypto";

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

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return Response.json({ error: "Booking storage is not configured yet. Add the Supabase URL and service role key to the server environment." }, { status: 503 });
  }

  const createdAt = new Date().toISOString();
  const bookingNumber = `SG-BK-${randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;
  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/bookings`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({ booking_number: bookingNumber, form_type: payload.formType, form_data: data, created_at: createdAt }),
      cache: "no-store",
    });
    if (!response.ok) {
      const details = await response.text();
      console.error("Supabase booking insert failed:", response.status, details);
      return Response.json({ error: "We could not save your application. Please check the Supabase table setup and try again." }, { status: 502 });
    }
    return Response.json({ booking: { id: bookingNumber, formType: payload.formType, data, createdAt } }, { status: 201 });
  } catch (error) {
    console.error("Supabase booking request failed:", error);
    return Response.json({ error: "We could not reach the booking database. Please try again." }, { status: 502 });
  }
}

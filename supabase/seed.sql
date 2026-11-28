insert into public.bookings (booking_number, form_type, form_data)
values (
  'SG-BK-DEMO01',
  'customer',
  '{
    "fullName": "Demo Customer",
    "mobileNumber": "+91 90000 00000",
    "projectName": "SwapnaBhoomi Township",
    "bookingType": "Plot Booking",
    "plotNo": "DEMO-01",
    "bookingAmount": "11000",
    "paymentMode": "UPI",
    "transactionId": "DEMO-TRANSACTION",
    "declarationTruth": true,
    "declarationTerms": true
  }'::jsonb
)
on conflict (booking_number) do nothing;

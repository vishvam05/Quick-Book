import { dateFormat } from "../lib/dateFormat.js"
export const bookingConfirmationTemplate = ({booking})=>{
return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Booking Confirmed</title>
</head>
<body style="margin:0; padding:0; background-color:#0f0f13; font-family: Arial, Helvetica, sans-serif;">

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#0f0f13; padding:40px 0;">
    <tr>
      <td align="center">

        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background-color:#1a1a22; border-radius:12px; overflow:hidden; border:1px solid #2a2a35;">

          <!-- Header -->
          <tr>
            <td style="background-color:#F84565; padding:28px 32px; text-align:center;">
              <span style="color:#ffffff; font-size:22px; font-weight:bold; letter-spacing:0.5px;">QuickShow</span>
            </td>
          </tr>

          <!-- Success Banner -->
          <tr>
            <td style="padding:32px 32px 0 32px; text-align:center;">
              <div style="width:56px; height:56px; background-color:rgba(248,69,101,0.15); border-radius:50%; margin:0 auto 16px auto; text-align:center; line-height:56px;">
                <span style="color:#F84565; font-size:28px;">&#10003;</span>
              </div>
              <h1 style="color:#ffffff; font-size:22px; margin:0 0 8px 0;">Booking Confirmed!</h1>
              <p style="color:#a0a0ab; font-size:14px; margin:0; line-height:1.5;">
                Hi ${booking.user.name}, your tickets are booked. Get ready for the show!
              </p>
            </td>
          </tr>

          <!-- Movie Card -->
          <tr>
            <td style="padding:28px 32px 0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#22222c; border-radius:10px; border:1px solid #2a2a35;">
                <tr>
                  <td style="padding:16px;" width="110">
                    <img src="https://image.tmdb.org/t/p/original${booking.show.movie.poster_path}" alt="${booking.show.movie.title}" width="90" style="border-radius:8px; display:block; object-fit:cover;" />
                  </td>
                  <td style="padding:16px 16px 16px 0; vertical-align:middle;">
                    <p style="color:#ffffff; font-size:17px; font-weight:bold; margin:0 0 6px 0;">${booking.show.movie.title}</p>
                    <p style="color:#a0a0ab; font-size:13px; margin:0 0 4px 0;">${dateFormat(booking.show.showDateTime)}</p>
                    <p style="color:#a0a0ab; font-size:13px; margin:0;">Booking ID: ${booking._id}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Details Table -->
          <tr>
            <td style="padding:24px 32px 0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:10px 0; border-bottom:1px solid #2a2a35; color:#a0a0ab; font-size:13px;">Seats</td>
                  <td style="padding:10px 0; border-bottom:1px solid #2a2a35; color:#ffffff; font-size:13px; text-align:right; font-weight:bold;">${booking.bookedSeats.join(", ")}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0; border-bottom:1px solid #2a2a35; color:#a0a0ab; font-size:13px;">Total Tickets</td>
                  <td style="padding:10px 0; border-bottom:1px solid #2a2a35; color:#ffffff; font-size:13px; text-align:right; font-weight:bold;">${booking.bookedSeats.length}</td>
                </tr>
                <tr>
                  <td style="padding:14px 0 0 0; color:#ffffff; font-size:15px; font-weight:bold;">Amount Paid</td>
                  <td style="padding:14px 0 0 0; color:#F84565; font-size:18px; text-align:right; font-weight:bold;">$ ${booking.amount}</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td style="padding:32px 32px 8px 32px; text-align:center;">
              <a href="https://quick-book-beta.vercel.app/my-bookings" style="display:inline-block; background-color:#F84565; color:#ffffff; text-decoration:none; font-size:14px; font-weight:bold; padding:13px 32px; border-radius:8px;">
                View My Bookings
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:32px 32px 28px 32px; text-align:center; border-top:1px solid #2a2a35; margin-top:24px;">
              <p style="color:#6b6b75; font-size:12px; margin:20px 0 4px 0;">
                Please arrive at least 15 minutes before showtime.
              </p>
              <p style="color:#6b6b75; font-size:12px; margin:0;">
                &copy; 2026 QuickShow. All rights reserved.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>`
}
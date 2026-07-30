import { Inngest } from "inngest";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import sendEmail from "../configs/nodeMailer.js";

// Create a client to send and receive events
export const inngest = new Inngest({ id: "movie-booking-platform" });

//  Create user from clerk using inngest to MONGODB
const syncUserCreation = inngest.createFunction(
  { id: "sync-user-from-clerk", triggers: { event: "clerk/user.created" } },
  async ({ event }) => {
    const { id, first_name, last_name, email_addresses, image_url } =
      event.data;
    const userData = {
      _id: id,
      email: email_addresses[0].email_address,
      name: first_name + " " + last_name,
      image: image_url,
    };
    await User.create(userData);
  },
);
// Delete user from MONGODB
const syncUserDeletion = inngest.createFunction(
  { id: "delete-user-with-clerk", triggers: { event: "clerk/user.deleted" } },

  async ({ event }) => {
    const { id } = event.data;
    await User.findByIdAndDelete(id);
  },
);
// Update user data in database
const syncUserUpdation = inngest.createFunction(
  { id: "update-user-with-clerk", triggers: { event: "clerk/user.updated" } },

  async ({ event }) => {
    const { id, first_name, last_name, email_addresses, image_url } =
      event.data;
    const userData = {
      _id: id,
      email: email_addresses[0].email_address,
      name: first_name + " " + last_name,
      image: image_url,
    };
    await User.findByIdAndUpdate(id, userData);
  },
);
// ingest fn to release seat after 10 min if payment not successful

const releaseSeatsAndDeleteBooking = inngest.createFunction(
  {
    id: "release-seats-delete-booking",
    triggers: { event: "app/checkpayment" },
  },
  async ({ event, step }) => {
    const tenMinutesLater = new Date(Date.now() + 10 * 60 * 1000);
    await step.sleepUntil("wait-until-10-minutes", tenMinutesLater);

    await step.run("check-payment-status", async () => {
      const bookingId = event.data.bookingId;
      const booking = await Booking.findById(bookingId);

      //  if payment not done release seat
      if (!booking.isPaid) {
        const show = await Show.findById(booking.show);
        booking.bookedSeats.forEach((seat) => {
          delete show.occupiedSeats[seat];
        });
        show.markModified("occupiedSeats");
        await show.save();
        await Booking.findByIdAndDelete(booking._id);
      }
    });
  },
);

// sending mail confirmation
const image_base_url = process.env.TMDB_IMAGE_BASE_URL;
const sendingBookingConfirmationEmail = inngest.createFunction(
  {id: 'send-booking-confirmation-email', triggers: {event: 'app/show.booked'}},
  async({event, step})=>{
    const {bookingId} = event.data;
    const booking = await Booking.findById(bookingId).populate({
      path: 'show',
      populate: {
        path: "movie" , model: "Movie"
      }
    }).populate('user');

    await sendEmail({
      to : booking.user.email,
      subject: `Payment Confirmation: "${booking.show.movie.title}" booked!`,
      body: `<!DOCTYPE html>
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
                    <img src="${image_base_url + booking.show.movie.poster_path}" alt="${booking.show.movie.title}" width="90" style="border-radius:8px; display:block; object-fit:cover;" />
                  </td>
                  <td style="padding:16px 16px 16px 0; vertical-align:middle;">
                    <p style="color:#ffffff; font-size:17px; font-weight:bold; margin:0 0 6px 0;">${booking.show.movie.title}</p>
                    <p style="color:#a0a0ab; font-size:13px; margin:0 0 4px 0;">${booking.show.showDateTime}&nbsp;&bull;&nbsp; {{showTime}}</p>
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
              <a href="${process.env.FRONTEND_URL}/my-bookings" style="display:inline-block; background-color:#F84565; color:#ffffff; text-decoration:none; font-size:14px; font-weight:bold; padding:13px 32px; border-radius:8px;">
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
    })
  }
)
export const functions = [syncUserCreation, syncUserDeletion, syncUserUpdation, releaseSeatsAndDeleteBooking, sendingBookingConfirmationEmail];

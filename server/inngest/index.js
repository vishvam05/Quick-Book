import { Inngest } from "inngest";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import sendEmail from "../configs/nodeMailer.js";
import { bookingConfirmationTemplate } from "../configs/emailTemplates.js";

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
      body: bookingConfirmationTemplate({booking})
    })
  }
)
export const functions = [syncUserCreation, syncUserDeletion, syncUserUpdation, releaseSeatsAndDeleteBooking, sendingBookingConfirmationEmail];

import mongoose from "mongoose";

export default async function connectDB() {
  try {
    mongoose.connection.on("connected", () =>
      console.log("Database connected"),
    );
    await mongoose.connect(`${process.env.MONGODB_URI}/quickbook`);
  } catch (error) {
    console.log(error.message);
  }
}

import mongoose from "mongoose";

const testSchema = new mongoose.Schema({
  testType: { type: String, required: true }, // Blood Test, Urine Test, etc.
  date: { type: String, required: true }, // Selected Date
  time: { type: String, required: true }, // Selected Time
  report: { type: String, default: "" }, // Report Image URL (added by Admin)
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  mobile: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  tests: [testSchema], // Store multiple test bookings for a user
});

const User = mongoose.model("User", userSchema);
export default User;


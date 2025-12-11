import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import User from "../models/UserModel.js";
import multer from "multer";

import verifyToken  from "../middleware/auth.js"; // Ensure the correct file extension

const saltRounds = 10;
const router = express.Router();

const SECRET_KEY = process.env.JWT_SECRET_KEY;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
let otpStore = {}; 
const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
};

const storage = multer.memoryStorage(); // Store the file in memory as a Buffer
const upload = multer({ storage: storage });

// ✅ Add report image to a user's test
router.post("/add-report", upload.single("reportImage"), async (req, res) => {
  try {
    const { userId, testIndex } = req.body;

    if (!userId || testIndex === undefined || !req.file) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found." });

    if (!user.tests[testIndex]) {
      return res.status(400).json({ message: "Invalid test index." });
    }

    // Convert the uploaded image to Base64
    const reportImageBase64 = req.file.buffer.toString("base64");
    const reportUrl = `data:${req.file.mimetype};base64,${reportImageBase64}`;

    user.tests[testIndex].report = reportUrl; // Add report image link
    await user.save();

    res.json({ message: "Report added successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Server error.", error: error.message });
  }
});
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("name email mobile tests");
    
    const formattedUsers = users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      tests: user.tests // Keeping tests so we can add reports
    }));

    res.json(formattedUsers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error: error.message });
  }
});
// Send OTP
router.post('/send-otp2', async (req, res) => {
  const { email } = req.body;
  const otp = generateOtp();

  // Set OTP expiry time (5 minutes)
  otpStore[email] = { otp, expires: Date.now() + 300000 };

  // Create a transporter using your email service (here using Gmail as an example)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'itsayushmaurya991@gmail.com',
      pass: 'enld uruf jduj dels',
    },
  });

  // Mail options
  const mailOptions = {
    from: 'itsayushmaurya991@gmail.com',
    to: email,
    subject: 'Your OTP Code',
    text: `Your OTP code is: ${otp}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'OTP sent to your email' });
  } catch (error) {
    res.status(500).json({ message: 'Error sending OTP' });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  if (otpStore[email] && otpStore[email].otp === otp && Date.now() < otpStore[email].expires) {
    delete otpStore[email]; // Remove OTP after successful verification
    res.status(200).json({ message: 'OTP verified' });
  } else {
    res.status(400).json({ message: 'Invalid or expired OTP' });
  }
});

// Register User
router.post('/register', async (req, res) => {
  const { name, email, mobile, password } = req.body;
  try {
    // Hash the password before saving
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create a new user without a role field
    const newUser = new User({ name, email, mobile, password: hashedPassword });

    // Save the user to the database
    await newUser.save();

    // Generate token
    const token = jwt.sign({ userId: newUser._id }, SECRET_KEY, { expiresIn: '1h' });

    res.status(201).json({ message: 'User registered successfully', token, user: newUser });
  } catch (err) {
    console.error("Error during user registration:", err);
    res.status(500).json({ message: 'Error registering user' });
  }
});

// Login User (Navigate to Dashboard)
router.post('/login', async (req, res) => {
  const { mobile, password } = req.body;
  try {
    const user = await User.findOne({ mobile });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    // Set expiration time (1 hour)
    const expiresIn = 3600;

    // Create JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, { expiresIn });

    res.json({ message: 'Login successful', token, user, expiresIn });
  } catch (err) {
    res.status(500).json({ error: 'Failed to login' });
  }
});


// Send OTP for password reset (same as before)
router.post('/send-otp', async (req, res) => {
  const { email } = req.body;
  try {
    // Check if the user exists in the database
    let user = await User.findOne({ email });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    if (user) {
      // If user exists, it's for password reset
      user.otp = hashedOtp;
      user.otpExpires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes
      await user.save();

      // Send OTP for password reset
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: EMAIL_USER, pass: EMAIL_PASS },
      });

      const mailOptions = {
        from: EMAIL_USER,
        to: email,
        subject: 'Password Reset OTP',
        text: `Your OTP for password reset is: ${otp}`,
      };

      await transporter.sendMail(mailOptions);
      return res.json({ success: true, message: 'OTP sent to your email for password reset.' });
    } else {
      // If the user doesn't exist, it's for registration
      user = new User({ email, otp: hashedOtp, otpExpires: Date.now() + 10 * 60 * 1000 });
      await user.save();

      // Send OTP for registration
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: EMAIL_USER, pass: EMAIL_PASS },
      });

      const mailOptions = {
        from: EMAIL_USER,
        to: email,
        subject: 'Registration OTP',
        text: `Your OTP for registration is: ${otp}`,
      };

      await transporter.sendMail(mailOptions);
      return res.json({ success: true, message: 'OTP sent to your email for registration.' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to send OTP.', error: err.message });
  }
});

// Reset Password
router.post('/forgot-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isOtpValid = await bcrypt.compare(otp, user.otp);
    if (!isOtpValid || Date.now() > user.otpExpires)
      return res.status(400).json({ message: 'Invalid or expired OTP.' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
});

// Profile Route
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -otp -otpExpires');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({ status: 'success', user });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

router.post("/book-test", verifyToken, async (req, res) => {
  try {
    const { testType, date, time } = req.body;

    // Validate input fields
    if (!testType || !date || !time) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Get userId from token (No need to send userId from frontend)
    const userId = req.user.userId;

    // Find the logged-in user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Save booking details
    user.tests.push({ testType, date, time }); // Changed `bookings` to `tests` to match your schema
    await user.save();

    res.status(201).json({ message: "Test booked successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Server error. Try again later." });
  }
});




router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("name email mobile tests");
    
    const formattedUsers = users.map(user => ({
      _id: user._id,
      name: user.name,
      email: user.email,
      mobile: user.mobile,
      tests: user.tests // Keeping tests so we can add reports
    }));

    res.json(formattedUsers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error: error.message });
  }
});


// ✅ Add report image to a user's test
router.post("/add-report", async (req, res) => {
  try {
    const { userId, testIndex, reportUrl } = req.body;

    if (!userId || testIndex === undefined || !reportUrl) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found." });

    if (!user.tests[testIndex]) {
      return res.status(400).json({ message: "Invalid test index." });
    }

    user.tests[testIndex].report = reportUrl; // Add report image link
    await user.save();

    res.json({ message: "Report added successfully!" });
  } catch (error) {
    res.status(500).json({ message: "Server error." });
  }
});





export default router;

import express from "express";
import cors from "cors";
import connectDB from "./db.js";
import userRoutes from "./routes/userRoutes.js";

connectDB();

const app = express();
app.use(express.json());

// Configure CORS to allow all origins or specify a particular origin
app.use(cors({
    origin: "http://localhost:3000", // Replace with your frontend URL
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

// Routes
app.use('/api/users', userRoutes);

console.log('API routes are registered');
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../Styles/login.css";
import Image18 from "../image/WhatsApp Image 2025-02-14 at 12.11.20_fca74486.jpg";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
  
      const data = await response.json();
      if (data.success) {
        setMessage("OTP sent to your email.");
        setStep(2);
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Server error. Try again later.");
    }
  };
  

  const handleResetPassword = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });
  
      const data = await response.json();
      if (data.success) {
        setMessage("Password updated successfully.");
        window.location.href = "/login";
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Server error. Try again later.");
    }
  };
  

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-image">
          <img src={Image18} alt="Forgot Password Illustration" />
        </div>
        <div className="login-form">
          <h2>{step === 1 ? "Forgot Password" : "Reset Password"}</h2>
          {step === 1 ? (
            <form onSubmit={handleSendOtp}>
              <div className="form-group">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit">Send OTP</button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit">Reset Password</button>
            </form>
          )}
          {message && <p className="message">{message}</p>}

          <div className="register-link">
            <Link to="/login">Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;

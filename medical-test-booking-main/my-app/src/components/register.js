import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../Styles/register.css';
import Image19 from "../image/WhatsApp Image 2025-02-14 at 12.11.20_fca74486.jpg";

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
  });
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const navigate = useNavigate();

  const sendOtp = async () => {
    const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/send-otp2`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: formData.email }),
    });
  
    const data = await response.json();
    if (response.ok) {
      setOtpSent(true);
      alert("OTP sent to your email");
    } else {
      alert(data.message);
    }
  };
  
  const verifyOtp = async () => {
    const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: formData.email, otp }),
    });
  
    const data = await response.json();
    if (response.ok) {
      setIsOtpVerified(true);
      alert("OTP Verified! You can now register.");
    } else {
      alert(data.message);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!isOtpVerified) {
      alert("Please verify OTP first.");
      return;
    }
  
    const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
  
    const data = await response.json();
  
    if (response.ok) {
      localStorage.setItem("token", data.token);
      navigate("/login");
    } else {
      alert(data.message);
    }
  };
  

  return (
    <div className="login-page">

    <div className="login-container">
      <div className="login-image">
      <img src={Image19} alt="Login Illustration" />
      </div>
      <div className="login-form">
        <h1>Create an Account</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              type="text"
              id="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="mobile">Mobile Number</label>
            <input
              type="text"
              id="mobile"
              placeholder="Enter your mobile number"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>
          {otpSent && !isOtpVerified && (
            <div className="form-group">
              <label htmlFor="otp">Enter OTP</label>
              <input
                type="text"
                id="otp"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
              <button type="button" onClick={verifyOtp} className="otp-button">
                Verify OTP
              </button>
            </div>
          )}
          {!otpSent && (
            <button type="button" onClick={sendOtp} className="otp-button">
              Send OTP to Email
            </button>
          )}
          {isOtpVerified && (
            <button type="submit" className="submit-button">
              Register
            </button>
          )}
        </form>
        <div className="register-link">
          Already have an account? <a href="/login">Login here</a>
        </div>
       
      </div>
    </div>
    </div>

  );
};

export default Register;






















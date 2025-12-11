import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../Styles/admin.css";

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [reportUrl, setReportUrl] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedTestIndex, setSelectedTestIndex] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Fixed admin credentials
  const ADMIN_USERNAME = "admin";
  const ADMIN_PASSWORD = "password123"; // Change to your preferred password

  useEffect(() => {
    if (isAuthenticated) {
      fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/users`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })
        .then((res) => res.json())
        .then((data) => setUsers(data))
        .catch((error) => console.error("Error fetching users:", error));
    }
  }, [isAuthenticated]);
  

  // Handle Admin Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      localStorage.setItem("adminAuth", "true"); // Store login state
    } else {
      alert("Invalid username or password!");
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("adminAuth");
  };

  // Check if admin is already logged in
  useEffect(() => {
    if (localStorage.getItem("adminAuth") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleAddReport = async () => {
    if (!selectedUser || selectedTestIndex === null || !reportUrl) {
      alert("Please select a user, test, and upload a report image.");
      return;
    }

    const formData = new FormData();
    formData.append("userId", selectedUser);
    formData.append("testIndex", selectedTestIndex);
    formData.append("reportImage", reportUrl);

    const response = await fetch(`${process.env.REACT_APP_API_BASE_URL}/api/users/add-report`, {
      method: "POST",
      body: formData,
    });
    

    if (response.ok) {
      alert("Report added successfully!");
      closeModal();
      window.location.reload();
    } else {
      alert("Failed to add report.");
    }
  };

  const closeModal = () => {
    setSelectedUser(null);
    setSelectedTestIndex(null);
    setReportUrl("");
  };

  return (
    <div className="dashboard-container">
      {!isAuthenticated ? (
        // Admin Login Form
        <div className="admin-login">
          <h2>Admin Login</h2>
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="login-btn">
              Login
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Admin Panel */}
          <div className="dashboard-header">
            <img
              src="https://i.pinimg.com/736x/2f/cf/79/2fcf7943c8fea1a69ded929d01e27d30.jpg"
              alt="Admin Background"
              className="dashboard-bg"
            />
          </div>

          {/* Admin Profile Section */}
          <div className="profile-section">
            <div className="profile-avatar">
              <img
                src="https://i.pinimg.com/736x/b9/ad/b2/b9adb2c0c4adfa52f4c68afb4a7a8cc7.jpg"
                className="avatar-icon"
                alt="Admin Icon"
              />
            </div>
            <div className="profile-details">
              <h2>Admin Panel</h2>
              <p>Manage Users & Reports</p>
            </div>
          </div>

          {/* Navbar */}
          <div className="dashboard-nav">
            <p>Users List</p>
            <p>Reports</p>
            <p onClick={handleLogout} style={{ cursor: "pointer", color: "red" }}>
              Logout
            </p>
          </div>

          {/* User Data Section */}
          <div className="tests-section3">
            {users.length > 0 ? (
              <div className="test-grid3">
                {users.map((user) => (
                  <div key={user._id} className="test-card3">
                    <div className="test-info3">
                      <h3>{user.name}</h3>
                      <p>Email: {user.email}</p>
                    </div>

                    <div className="user-tests3">
                      <h4>Booked Tests</h4>
                      {user.tests.length > 0 ? (
                        <div className="test-list-container">
                          <ul className="test-list3">
                            {user.tests.map((test, index) => (
                              <li key={index} className="test-item3">
                                <p>
                                  <strong>Test:</strong> {test.testType} |{" "}
                                  <strong>Date:</strong> {test.date} |{" "}
                                  <strong>Time:</strong> {test.time}
                                </p>
                                <p>
                                  <strong>Report:</strong>{" "}
                                  {test.report ? (
                                    <img
                                      src={test.report}
                                      alt="Test Report"
                                      className="report-image"
                                      onClick={() => window.open(test.report, "_blank")}
                                    />
                                  ) : (
                                    "Not Uploaded"
                                  )}
                                </p>
                                <button
                                  className="add-report-btn3"
                                  onClick={() => {
                                    setSelectedUser(user._id);
                                    setSelectedTestIndex(index);
                                  }}
                                >
                                  Add Report
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <p>No tests booked.</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>Loading users...</p>
            )}
          </div>

          {/* Upload Report Modal */}
          {selectedUser !== null && (
            <div className="report-upload-modal">
              <div className="modal-content">
                <h3>Upload Report</h3>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setReportUrl(e.target.files[0])}
                />
                <div className="modal-buttons">
                  <button className="submit-btn" onClick={handleAddReport}>
                    Submit
                  </button>
                  <button className="close-btn" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Admin;

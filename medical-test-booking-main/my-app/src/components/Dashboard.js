import { useEffect, useState } from "react";
import "../Styles/Dashboard.css";
import {  FaTimes } from "react-icons/fa";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
    }
  }, []);
  const downloadReport = (imageUrl) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = "Test_Report.png"; // You can customize the file name
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handlePrecautionClick = (testType) => {
    setSelectedTest(testType);
  };

  return (
    <div className="dashboard-container">
      {/* Background Header Image */}
      <div className="dashboard-header">
        <img src="https://i.pinimg.com/736x/2f/cf/79/2fcf7943c8fea1a69ded929d01e27d30.jpg" alt="Lab Background" className="dashboard-bg" />
      </div>

      {/* Profile Section */}
      {user && (
        <div className="profile-section">
          <div className="profile-avatar">
            <img src="https://i.pinimg.com/736x/b9/ad/b2/b9adb2c0c4adfa52f4c68afb4a7a8cc7.jpg" className="avatar-icon" alt="Account-icon" />
          </div>
          <div className="profile-details">
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <p>{user.mobile}</p>
            <p>(In case reports are not showing please logout and login again)</p>
          </div>
        </div>
      )}

      {/* Navbar Links */}
      <div className="dashboard-nav">
        <p>My Reports</p>
        
        <p  onClick={handleLogout} style={{ cursor: "pointer", color: "red" }}>
         Logout
      </p>
      </div>

      {/* Booked Tests Section */}
      <div className="tests-section2">
  {user?.tests?.length > 0 ? (
    <div className="test-grid2">
      {user.tests.map((test, index) => (
        <div key={index} className="test-card2">
          <p className="test-date">
            {test.date} <span>{test.time}</span>
          </p>
          <div className="test-image">
            {test.report ? (
              <img src={test.report} alt="Test Report" />
            ) : (
              <p>No Report</p>
            )}
          </div>
          <h4 className="test-name">{test.testType}</h4>
          <div className="Button12">
            <button
              className="precaution-button"
              onClick={() => handlePrecautionClick(test.testType)}
            >
              View Precaution
            </button>
            {test.report && ( // Only show Download button if the report exists
              <button
                className="precaution-button"
                onClick={() => downloadReport(test.report)}
              >
                Download
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p>No tests booked yet.</p>
  )}
</div>


      {/* Logout Button */}
     

      {/* Precaution Modal */}
      {selectedTest && (
        <div className="precaution-modal">
          <div className="modal-content">
            <button className="close-button" onClick={() => setSelectedTest(null)}>
              <FaTimes />
            </button>
            <h3>Precautions for {selectedTest}</h3>
            <p>
              {selectedTest === "Blood Test" && "Do not eat 8-12 hours before the test."}
              {selectedTest === "Urine Test" && "Drink plenty of water before the test."}
              {selectedTest === "BP Test" && "Avoid caffeine and smoking before the test."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

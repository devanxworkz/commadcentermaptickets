import "./App.css";

import RealTimeChart from "./Components/RealTimeChart";
import Login from "./Components/Login";

// Ticket System Pages
import TicketList from "./Components/TicketList";
import TicketDetails from "./Components/TicketDetails";
import TicketForm from "./Components/TicketForm";
import TicketUi from './Components/TicketUi';

import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

function App() {
  const [isLoggedIn, setIsLoggedIn] = React.useState(
    () => localStorage.getItem("isLoggedIn") === "true"
  );

  // Keep login state stored
  useEffect(() => {
    localStorage.setItem("isLoggedIn", isLoggedIn);
  }, [isLoggedIn]);

  // Redirect if not logged in
  const ProtectedRoute = ({ children }) => {
    return isLoggedIn ? children : <Navigate to="/" />;
  };

  return (
    <Router>
      <Routes>

        {/* Login Page */}
        <Route 
          path="/" 
          element={<Login setIsLoggedIn={setIsLoggedIn} />} 
        />

        {/* Dashboard */}
        <Route 
          path="/dashboard" 
          element={<ProtectedRoute><RealTimeChart /></ProtectedRoute>} 
        />

        {/* TICKET LIST PAGE */}
        {/* <Route 
          path="/tickets" 
          element={<ProtectedRoute><TicketUi /></ProtectedRoute>} 
        /> */}

        {/* TICKET DETAILS PAGE */}
        {/* <Route 
          path="/tickets/:id" 
          element={<ProtectedRoute><TicketDetails /></ProtectedRoute>} 
        /> */}

        {/* CREATE NEW TICKET */}
        {/* <Route 
          path="/tickets/create" 
          element={<ProtectedRoute><TicketForm /></ProtectedRoute>} 
        /> */}

        {/* EDIT TICKET */}
        {/* <Route path="/tickets/edit/:id" element={<TicketForm mode="edit" />} /> */}

      </Routes>
    </Router>
  );
}

export default App;

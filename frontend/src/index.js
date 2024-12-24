import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import './main.css'
import './colors.css'
import App from "./App";
import PatientProfile from './Pages/Patient/PatientProfile'
import reportWebVitals from "./reportWebVitals";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AuthProvider from "./Context/AuthContext";
import Calendar from "./Pages/Patient/Calender";
import ConsultationInterface from "./Pages/Patient/Consultation";
import Notification from "./Pages/Patient/Notification";
import DoctorNotification from './Pages/Doctor/Notification'
import DoctorDashboard from "./Pages/Doctor/DoctorDashboard,";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <AuthProvider>
    <Routes>
      <Route path='/profile' element={<PatientProfile />} />
      <Route path='/calender' element={<Calendar />} />
      <Route path='/consultation' element={<ConsultationInterface />} />
      <Route path='/notification' element={<Notification />} />
      <Route path='/doctor-notification' element={<DoctorNotification />} />
      <Route path='/doctor-dashboard' element={<DoctorDashboard />} />
     </Routes>
      <App />
    </AuthProvider>
  </BrowserRouter>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

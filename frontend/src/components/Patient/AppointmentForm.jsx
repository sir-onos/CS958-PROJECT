import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarAlt,
  faClock,
  faExclamationCircle,
  faSave,
  faTimes
} from "@fortawesome/free-solid-svg-icons";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AppointmentForm = ({ doctor, onSubmit, onCancel }) => {
  const [appointmentData, setAppointmentData] = useState({
    patient: "",
    doctor: doctor._id,
    appointmentDate: "",
    startTime: "",
    endTime: "",
    status: "scheduled",
    disease: ""
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (
      name === "appointmentDate" ||
      name === "startTime" ||
      name === "endTime"
    ) {
      const selectedDate = new Date(value);

      if (selectedDate < new Date()) {
        toast.error(`${name} cannot be set to a past date or time.`, {
          position: "top-right",
          autoClose: 3000
        });

        setAppointmentData({
          ...appointmentData,
          [name]: appointmentData[name]
        });
        return;
      }
    }
    setAppointmentData({ ...appointmentData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(appointmentData);
  };

  return (
    <div className="fixed top-0 left-0 w-full h-full flex items-center justify-center z-50 bg-opacity-10 modal">
      <div className="bg-white p-6 rounded-lg shadow-lg p-3">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold col-blue">
            Book an appointment
          </h2>
          <button
            type="button"
            onClick={onCancel}
            className="col-blue bg-unset hover:text-indigo-400 focus:outline-none"
          >
            <FontAwesomeIcon icon={faTimes} size="md" className="cancel-icon" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="appointment-booking">
          <div className="mb-4">
            <label className="block primary-text text-bold text-sm mb-2">
              Appointment Date
            </label>
            <input
              type="date"
              name="appointmentDate"
              value={appointmentData.appointmentDate}
              onChange={handleInputChange}
              className="border-2 border-indigo-600 rounded-lg px-4 py-3"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block primary-text text-sm mb-2">
              Start Time
            </label>
            <input
              type="time"
              name="startTime"
              value={appointmentData.startTime}
              onChange={handleInputChange}
              className="w-full border-2 border-indigo-600 rounded-lg px-4 py-3"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block primary-text text-sm mb-2">
              End Time
            </label>
            <input
              type="time"
              name="endTime"
              value={appointmentData.endTime}
              onChange={handleInputChange}
              className="w-full border-2 border-indigo-600 rounded-lg px-4 py-3"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block primary-text text-sm mb-2">
              Disease
            </label>
            <input
              type="text"
              name="disease"
              value={appointmentData.disease}
              onChange={handleInputChange}
              className="w-full border-2 border-indigo-600 rounded-lg px-4 py-3"
              required
            />
          </div>
          <div className="text-center">
            <button
              type="submit"
              className="blue-bg  text-white py-2 px-6 rounded-mg focus:shadow-outline-indigo active:bg-indigo-800 transform transition-transform duration-300 ease-in-out"
            >
              Book Appointment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AppointmentForm;

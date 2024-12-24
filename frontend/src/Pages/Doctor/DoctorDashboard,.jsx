import React, { useContext, useEffect, useState } from "react";
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg } from '../../Styles'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Link } from "react-router-dom";
import {
  faUserMd,
  faMapMarkerAlt,
  faPhone,
  faClock,
  faStethoscope,
  faInfoCircle,
  faUserPlus,
  faEdit,
  faTimes,
  faSave,
  faUser,
  faCheckCircle,
  faBan,
  faPencilAlt,
  faTrash,
  faSignOutAlt
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Footer from "../../components/Footer";
import { AuthContext } from "../../Context/AuthContext";
import { useNavigate } from "react-router-dom";
import menuIcon from '../../assets/icons/menu.svg'

const statusColors = {
  scheduled: "text-blue-500 ",
  completed: "text-green-500 ",
  canceled: "text-red-500 "
};

const pec = '%'
const px = 'px'
const em = 'em'
const Break = 'br'

const w90 = {
width:90+[pec]
}

const w95 = {
  width:95+[pec]
}

const fsSmall = {
  fontSize:.85+[em]
}

const fsNormal = {
  fontSize:.9+[em]
}

const w100 = {
width:100+[pec]
}

const fsMed = {
fontSize:1.5+[em]
}

const cardLinks = {
float:'left',
paddingLeft:1.5+[em],
paddingRight:1.5+[em],
cursor:'pointer'
}

function showMenu() {
document.querySelector('.card-menu').setAttribute('style','opacity:1;visibility:visible;transform:translateY(0)')
document.querySelector('.menu-item').addEventListener('click', hideMenu)
}
function hideMenu() {
document.querySelector('.card-menu').setAttribute('style','opacity:0;visibility:hidden;transform:translateY(5px)')
}
function showSideBar() {
document.querySelector('.side-bar').setAttribute('style','transform:translateX(0) !important')
document.querySelector('.blocker').setAttribute('style','opacity:1;visibility:visible;')
}
function hideSideBar() {
document.querySelector('.side-bar').setAttribute('style','transform:translateX(-150%) !important')
document.querySelector('.blocker').setAttribute('style','opacity:0;visibility:hidden;')
}

const DoctorDashboard = () => {
  const [doctor, setDoctor] = useState(null);
  // const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [editingField, setEditingField] = useState(null);
  const [editedValue, setEditedValue] = useState("");
  const [editedStatus, setEditedStatus] = useState({});
  const token = localStorage.getItem("token");
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  // console.log("appointments", appointments, token);
  // console.log("appointments", appointments);
  useEffect(() => {
    const doctorId = localStorage.getItem("userId");

    if (doctorId) {
      axios
        .get(
          `https://doctor-appointment-hpp0.onrender.com/appointment/doctor/${doctorId}`,
          {
            role: "docotor",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        .then((response) => {
          const data = response.data;
          // console.log("response", data.appointment[0].doctor);
          // setDoctor(data.appointment[0].doctor);
          setAppointments(data.appointment);
        })
        .catch((error) => {
          console.error("Error fetching doctor data:", error);
        });
    }
  }, [token]);

  useEffect(() => {
    const doctorId = localStorage.getItem("userId");
    // console.log("doctorId: ", doctorId, token);
    if (doctorId) {
      axios
        .get(
          `https://doctor-appointment-hpp0.onrender.com/doctor/${doctorId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        .then((response) => {
          const data = response.data;
          // console.log("response", data.doctor);
          setDoctor(data.doctor);
        })
        .catch((error) => {
          console.error("Error fetching doctor data:", error);
        });
    }
  }, [token]);

  const updateDoctorDetail = async (field, value) => {
    // console.log("Doctorid", doctor._id);
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    // console.log("token userId", token, userId);
    const requestBody = {
      [field]: value,
      role: "doctor"
    };
    try {
      const response = await axios.patch(
        `https://doctor-appointment-hpp0.onrender.com/doctor/${userId}`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 200) {
        const updatedDoctor = { ...doctor, [field]: value };
        setDoctor(updatedDoctor);
        setEditingField(null);
        toast.success(`Successfully updated ${field}`);
      } else {
        console.error("Failed to update patient detail");
      }
    } catch (error) {
      console.error("Error updating patient detail:", error);
      toast.error(`Error updating ${field}`);
    }
  };

  const updateEditedStatus = (appointmentId, status) => {
    setEditedStatus((prevState) => ({
      ...prevState,
      [appointmentId]: status
    }));
  };

  const handleStatusChange = (event, appointment) => {
    const newStatus = event.target.value;
    updateEditedStatus(appointment._id, newStatus);
  };

  const saveEditedStatus = async (appointmentId) => {
    const newStatus = editedStatus[appointmentId];
    const token = localStorage.getItem("token");
    const userId = localStorage.getItem("userId");
    // console.log("token userId", token, userId);
    const requestBody = {
      status: newStatus,
      role: "doctor"
    };
    try {
      const response = await axios.patch(
        `https://doctor-appointment-hpp0.onrender.com/appointment/${appointmentId}`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 200) {
        const updatedAppointments = appointments.map((appointment) =>
          appointment._id === appointmentId
            ? { ...appointment, status: newStatus }
            : appointment
        );
        setAppointments(updatedAppointments);
        toast.success("Appointment status updated successfully");
      } else {
        console.error("Failed to update appointment status");
      }
    } catch (error) {
      console.error("Error updating appointment status:", error);
      toast.error("Error updating appointment status");
    }
  };

  const deleteAppointment = async (appointmentId) => {
    const token = localStorage.getItem("token");
    // console.log("token", token);
    try {
      const response = await axios.delete(
        `https://doctor-appointment-hpp0.onrender.com/appointment/${appointmentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 200) {
        const updatedAppointments = appointments.filter(
          (appointment) => appointment._id !== appointmentId
        );
        setAppointments(updatedAppointments);
        toast.success("Appointment deleted successfully");
      } else {
        console.error("Failed to delete appointment");
      }
    } catch (error) {
      console.error("Error deleting appointment:", error);
      toast.error("Error deleting appointment");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
  // console.log("A", appointments.length);
  function showMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:1;visibility:visible;transform:translateY(0)')
    document.querySelector('.menu-item').addEventListener('click', hideMenu)
    }
    function hideMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:0;visibility:hidden;transform:translateY(5px)')
    }
    function showSideBar() {
    document.querySelector('.side-bar').setAttribute('style','transform:translateX(0) !important')
    document.querySelector('.blocker').setAttribute('style','opacity:1;visibility:visible;')
    }
    function hideSideBar() {
    document.querySelector('.side-bar').setAttribute('style','transform:translateX(-150%) !important')
    document.querySelector('.blocker').setAttribute('style','opacity:0;visibility:hidden;')
    }
    
  return (
    <>
      <div className="bg-gray-100 min-h-screen font-sans">
        <ToastContainer position="top-right" autoClose={3000} />{" "}
        <MainHead className='main-head fixed'>
        <div style={w90} className='d-align'>
          <div className='card-head d-align'>
            <text className='heavy col-blue absolute' style={fsMed}>Flash Health🩺</text>
          </div>
          <div className='card-head d-justify-end'>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'#'}><text>About</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'#'}>
              <text className="semi-bold">Dr. {doctor ? `${doctor.firstName}` : "Loading..."}</text>
              </Link>
              <div className='d-justify-end'>
              <StatusIndicator/>
              </div>
            </div>
            <div style={cardLinks} className='d-align hidden pdr-0'>
              <button className='btn-primary d-center' onClick={handleLogout}>
                <text>Logout</text>
              </button>
            </div>
            <div style={cardLinks} className='menu d-align pdr-0'>
              <div className='menu-bar d-center' onClick={showSideBar}>
                <img src={menuIcon} alt={'fa-menu'} />
              </div>
            </div>
          </div>
        </div>
      </MainHead>
      <div style={w100}  className="span-dex">
<SpanHead className="card-span-dex side-bar d-justify">
                <div style={w90}>
                <Break/><Break/><Break/>
                <div style={{marginTop:('7px')}}>
                <Link to={'#'}>
                <div className="cd-00 cd-active">
                    <text>Dashboard</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'#'}>
                <div className="cd-00">
                    <text>Appointments</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'#'}>
                <div className="cd-00">
                    <text>Calender</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'/doctor-notification'}>
                <div className="cd-00">
                    <text>Notification</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'#'}>
                <div className="cd-00">
                    <text>Consultation</text>
                </div>
                </Link>
                </div>
                <div className="cd-00">
                    <text>Notes</text>
                </div>
                </div>
            </SpanHead>
            <SpanHead className="card-span-dex span-dex-main">
            <div className="container mx-auto py-1 mt-12">
          <div className="patient-details quick-actions mt-8 d-center white-bg" style={w100}>
                    <div style={w95}>
                        <div className="det-00" style={w100}>
            <FsLarge size={1.5} className="font-semibold col-blue">
              Appointments
            </FsLarge><Break/>
            <text className="primary-text">
              Total Appointments: <text className="bold">{appointments.length}</text>
            </text>
                        </div>
                    </div>
                </div>

                <div className="patient-details quick-actions mgtp-1 d-center white-bg" style={w100}>
<div style={w95}>
{appointments.length > 0 ? (
              <>
            <FsLarge size={1.2} className="font-semibold col-blue">
              Upcoming Appointments
            </FsLarge>
                <Break/><Break/>
                <div className="d-center" style={w100}>
            <div style={w100}>
              <div className="table d-align" style={w100}>
                <div className="th">
                  <div className="tr bg-th">
                    <text className="bold" style={fsSmall}>Patient</text>
                  </div>
                  {appointments.map((appointment, index) => (
                        <div
                          key={appointment._id}
                          className={`group transition-all hover:bg-indigo-200 ${
                            index % 2 === 0 ? "bg-gray-100" : "bg-white"
                          }`}
                        >
                  <div className="tr">
                    <text className="primary-text" style={fsSmall}>
                    {`${appointment.patient.firstName} ${appointment.patient.lastName}`}
                    </text>
                    </div>
                    </div>
                    ))}
                </div>
                <div className="th">
                  <div className="tr bg-th">
                    <text className="bold" style={fsSmall}>Date</text>
                  </div>
                  {appointments.map((appointment, index) => (
                        <div
                          key={appointment._id}
                          className={`group transition-all hover:bg-indigo-200 ${
                            index % 2 === 0 ? "bg-gray-100" : "bg-white"
                          }`}
                        >
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>{appointment.appointmentDate}</text>
                  </div>
                </div>
                  ))}
                </div>
                <div className="th">
                  <div className="tr bg-th">
                    <text className="bold" style={fsSmall}>Time</text>
                  </div>
                  {appointments.map((appointment, index) => (
                        <div
                          key={appointment._id}
                          className={`group transition-all hover:bg-indigo-200 ${
                            index % 2 === 0 ? "bg-gray-100" : "bg-white"
                          }`}
                        >
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>{`${appointment.startTime} - ${appointment.endTime}`}
                    </text>
                  </div></div>
                ))}
                </div>
                <div className="th">
                  <div className="tr bg-th">
                    <text className="bold" style={fsSmall}>Disease</text>
                  </div>
                  {appointments.map((appointment, index) => (
                        <div
                          key={appointment._id}
                          className={`group transition-all hover:bg-indigo-200 ${
                            index % 2 === 0 ? "bg-gray-100" : "bg-white"
                          }`}
                        >
                  <div className="tr">
                    <button className="tr-btn red-outline">
                    <text className="bold" style={fsSmall}>{appointment.disease}</text>
                    </button>
                  </div>
                  </div>
                  ))}
                </div>
                <div className="th">
                  <div className="tr bg-th">
                    <text className="bold" style={fsSmall}>Status</text>
                  </div>
                  {appointments.map((appointment, index) => (
                        <div
                          key={appointment._id}
                          className={`group transition-all hover:bg-indigo-200 ${
                            index % 2 === 0 ? "bg-gray-100" : "bg-white"
                          }`}
                        >
                  <div className="tr">
                          <div style={{
                                position:'absolute',
                                transform: 'translateY(-20%) translateX(-15%)'
                              }}>
                          {editingField === appointment._id ? (
                              <div className="" style={{
                                transform: 'translateY(20%) translateX(12%)'
                              }}>
                                <select
                                  value={
                                    editedStatus[appointment._id] ||
                                    appointment.status
                                  }
                                  onChange={(event) =>
                                    handleStatusChange(event, appointment)
                                  }
                                  className="sel-input"
                                >
                                  <option value="scheduled">scheduled</option>
                                  <option value="completed">completed</option>
                                  <option value="canceled">canceled</option>
                                </select>
                                <button
                                  className="tr-btn blue-bg"
                                  onClick={() => {
                                    saveEditedStatus(appointment._id);
                                    setEditingField(null);
                                  }}
                                >
                                  <FsLarge className="col-white" size={.8}>Save</FsLarge>
                                </button>
                              </div>
                            ) : (
                              <div
                                className={`px-4 py-2 small ${
                                  statusColors[appointment.status]
                                }`}
                              >
                                {appointment.status}
                                <div
                                  className={`${
                                    statusColors[appointment.status]
                                  } ml-2 text-sm`}
                                  onClick={() => {
                                    setEditingField(appointment._id);
                                    setEditedStatus({
                                      ...editedStatus,
                                      [appointment._id]: appointment.status
                                    });
                                  }}
                                >
                                  <FontAwesomeIcon icon={faPencilAlt} style={{
                                    position:'absolute',
                                    transform: 'translateY(-130%) translateX(550%)'
                                  }} />
                                </div>
                              </div>
                            )}
                          </div>
                  </div>
                  </div>
                  ))}
                </div>
                <div className="th">
                  <div className="tr bg-th">
                    <text className="bold" style={fsSmall}>Actions</text>
                  </div>
                  {appointments.map((appointment, index) => (
                        <div
                          key={appointment._id}
                          className={`group transition-all hover:bg-indigo-200 ${
                            index % 2 === 0 ? "bg-gray-100" : "bg-white"
                          }`}
                        >
                  <div className="tr">
                      <div style={{
                        transform: 'translateY(-5%) translateX(-5%)'
                      }}>
                    <button className="tr-btn red-bg ml-2"
                      onClick={() => deleteAppointment(appointment._id)}
                    >
                      <FsLarge size={.8}>Delete</FsLarge>
                    </button>
                      </div>
                  </div>
                  </div>
                  ))}
                </div>
              </div>
              </div>
            </div>

                <Break/>
              </>
            ) : null}
</div>
  </div>
  <div className="patient-details p-6 quick-actions mt-10 d-center white-bg box-shadow-default">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-3" style={w100}>
              <div className="md:col-span-1 flex items-center">
                {doctor ? (
                  <div>
                    <FsLarge size={1.5} className="font-semibold col-blue">
                      <FsLarge>Dr. </FsLarge> {doctor.firstName} {doctor.lastName}
                    </FsLarge><Break/><Break/>
                    {/* Edit icon and logic for First Name */}
                    {editingField === "firstName" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("firstName", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <FontAwesomeIcon
                          icon={faUser}
                          className="text-blue-600 mr-2 text-xl"
                        />
                        <p className="text-lg text-gray-600">First Name:</p>
                        <p className="text-lg ml-2">{doctor.firstName}</p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("firstName");
                            setEditedValue(doctor.firstName);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}
                    {/* Last Name */}
                    {editingField === "lastName" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("lastName", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <FontAwesomeIcon
                          icon={faUser}
                          className="text-blue-600 mr-2 text-xl"
                        />
                        <p className="text-lg text-gray-600">Last Name:</p>
                        <p className="text-lg ml-2">{doctor.lastName}</p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("lastName");
                            setEditedValue(doctor.lastName);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}
                    {/* Edit icon and logic for Specialty */}
                    {editingField === "specialty" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("specialty", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        {/* Display the doctor's specialty */}
                        <FontAwesomeIcon
                          icon={faStethoscope}
                          className="text-blue-600 mr-2 w-5 h-5"
                        />
                        <p className="text-lg text-gray-600">Specialty:</p>
                        <p className="text-lg ml-2">{doctor.specialty}</p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("specialty");
                            setEditedValue(doctor.specialty);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}
                    {/* Edit icon and logic for Clinic Location */}
                    {editingField === "clinicLocation" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("clinicLocation", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <FontAwesomeIcon
                          icon={faMapMarkerAlt}
                          className="text-blue-600 mr-2 w-5 h-5"
                        />
                        <p className="text-lg text-gray-600">
                          Clinic Location:
                        </p>
                        <p className="text-lg ml-2">{doctor.clinicLocation}</p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("clinicLocation");
                            setEditedValue(doctor.clinicLocation);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Edit icon and logic for Contact Number */}
                    {editingField === "contactNumber" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("contactNumber", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <FontAwesomeIcon
                          icon={faPhone}
                          className="text-blue-600 mr-2 w-5 h-5"
                        />
                        <p className="text-lg text-gray-600">Contact Number:</p>
                        <p className="text-lg ml-2">{doctor.contactNumber}</p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("contactNumber");
                            setEditedValue(doctor.contactNumber);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Edit icon and logic for Working Hours */}
                    {editingField === "workingHours" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("workingHours", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <FontAwesomeIcon
                          icon={faClock}
                          className="text-blue-600 mr-2 w-5 h-5"
                        />
                        <p className="text-lg text-gray-600">Working Hours:</p>
                        <p className="text-lg ml-2">
                          {doctor.workingHours} hours per day
                        </p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("workingHours");
                            setEditedValue(doctor.workingHours);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Edit icon and logic for About */}
                    {editingField === "about" ? (
                      <div className="flex items-center mb-4">
                        <textarea
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() =>
                            updateDoctorDetail("about", editedValue)
                          }
                        >
                          <text className="col-white">Save</text>
                        </button>
                        <button
                          className="red-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text className="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <FontAwesomeIcon
                          icon={faInfoCircle}
                          className="text-blue-600 mr-2 w-5 h-5"
                        />
                        <p className="text-lg text-gray-600">About:</p>
                        <p className="text-lg ml-7">{doctor.about}</p>
                        <button
                          className="blue-bg ml-2 tr-btn"
                          onClick={() => {
                            setEditingField("about");
                            setEditedValue(doctor.about);
                          }}
                        >
                          <text className="col-white">Edit</text>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-lg">Loading doctor data...</p>
                )}
              </div>

              <div className="md:col-span-1">
                <div className="w-96 h-96 mx-auto relative rounded-full overflow-hidden">
                  <img
                    src={doctor ? doctor.profile : ""}
                    alt={doctor ? `${doctor.firstName} ${doctor.lastName}` : ""}
                    className="w-96 h-96 object-cover"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-50 hover:bg-opacity-70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p className="text-white text-lg font-semibold">
                      View Profile
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <h2 className="text-3xl font-semibold text-blue-600 mt-10">
            About Dr. {doctor ? doctor.firstName : "Loading..."}{" "}
            {doctor ? doctor.lastName : "Loading..."}
          </h2>
          {doctor ? (
            <>
              <p className="patient-details p-6 mt-2 quick-actions d-center white-bg">
                Dr. {doctor.firstName} {doctor.lastName} is a highly respected
                and accomplished medical professional in the field of{" "}
                {doctor.specialty}. With an extensive background in{" "}
                {doctor.specialty}, Dr. {doctor.lastName} has garnered a
                reputation for excellence and a commitment to improving the
                health and well-being of patients. Graduating with top honors
                from a renowned medical institution, Dr. {doctor.lastName}{" "}
                brings a wealth of knowledge and skill to every patient
                interaction.
              </p>

              <p className="patient-details p-6 mt-4 quick-actions d-center white-bg">
                The journey of healing and healthcare begins at{" "}
                {doctor.clinicLocation}, where Dr. {doctor.lastName} operates a
                modern and well-equipped medical practice. Patients can trust in
                the expertise and compassionate care provided by Dr.{" "}
                {doctor.lastName} and the dedicated team.
              </p>

              <p className="patient-details p-6 mt-4 quick-actions d-center white-bg">
                Dr. {doctor.lastName} believes in the importance of
                accessibility and is readily available to patients via phone at{" "}
                {doctor.contactNumber}. Whether you need to schedule an
                appointment or seek medical advice, Dr. {doctor.lastName} is
                just a call away.
              </p>

              <p className="patient-details p-6 mt-4 quick-actions d-center white-bg">
                With a commitment to the well-being of the community, Dr.{" "}
                {doctor.lastName}
                dedicates {doctor.workingHours} hours every day to patient care,
                ensuring that no medical concern goes unattended. This
                dedication extends to providing personalized treatment plans,
                tailored to meet the unique needs of each patient.
              </p>

              <p className="patient-details p-6 mt-4 quick-actions d-center white-bg">
                Beyond the clinical setting, Dr. {doctor.lastName} is known for
                involvement in health education and awareness programs,
                demonstrating a passion for improving public health. Patients
                not only receive expert medical care but also benefit from Dr.{" "}
                {doctor.lastName}'s guidance on preventive health measures.
              </p>

              <p className="patient-details p-6 mt-4 quick-actions d-center white-bg">
                Dr. {doctor.lastName} takes pride in fostering a welcoming and
                inclusive environment for patients of all backgrounds, ensuring
                that everyone feels comfortable and respected during
                consultations. Patients consistently commend Dr.{" "}
                {doctor.lastName} for exceptional bedside manner and the ability
                to explain complex medical concepts in an understandable way.
              </p>

              <p className="patient-details p-6 mt-4 quick-actions d-center white-bg">
                If you're looking for a healthcare provider who combines
                expertise, compassion, and a commitment to excellence, Dr.{" "}
                {doctor.lastName} is the ideal choice. Your health and
                well-being are the top priorities, and Dr. {doctor.lastName} is
                dedicated to guiding you on your path to optimal health.
                Experience the difference of patient-centered care with Dr.{" "}
                {doctor.firstName} {doctor.lastName}. Schedule your appointment
                today and embark on a journey toward a healthier, happier life
                under the care of a trusted medical professional.
              </p>
            </>
          ) : null}
        </div>
        <div className="blocker" onClick={hideSideBar}></div>
</SpanHead>
</div>
      </div>
    </>
  );
};

export default DoctorDashboard;

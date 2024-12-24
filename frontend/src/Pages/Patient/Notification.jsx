import React, { useContext, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg } from '../../Styles'
import menuIcon from '../../assets/icons/menu.svg'
import { Link } from "react-router-dom"
import {
  faPhone,
  faUserPlus,
  faEnvelope,
  faVenusMars,
  faCalendar,
  faTint,
  faUser,
  faEdit,
  faSave,
  faTimes,
  faTrash,
  faClock,
  faCheckCircle,
  faBan,
  faPencilAlt,
  faSignOutAlt
} from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Breadcrumb from "../../components/Breadcrumb";
import EditAppointmentModal from "../../components/Patient/EditAppointmentModal";
import Footer from "../../components/Footer";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../Context/AuthContext";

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


const Notification = () => {
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [editingField, setEditingField] = useState(null);
  const [editedValue, setEditedValue] = useState("");
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editAppointmentData, setEditAppointmentData] = useState(null);
  const [editedStatus, setEditedStatus] = useState({});
  const token = localStorage.getItem("token");
  // console.log("patientData", patient);
  // console.log("appointmentData", appointments);
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);

  useEffect(() => {
    const patientId = localStorage.getItem("userId");

    const fetchPatientData = async () => {
      try {
        if (patientId) {
          const response = await axios.get(
            `https://doctor-appointment-hpp0.onrender.com/appointment/patient/${patientId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const data = response.data;
          // setPatient(data.appointment[0].patient);
          setAppointments(data.appointment);
        }
      } catch (error) {
        console.error("Error fetching patient data:", error);
      }
    };

    fetchPatientData();
  }, [token]);

  useEffect(() => {
    const patientId = localStorage.getItem("userId");
    // console.log("patientId: ", patientId, token);
    if (patientId) {
      axios
        .get(
          `https://doctor-appointment-hpp0.onrender.com/patient/${patientId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        .then((response) => {
          const data = response.data;
          // console.log("response", data);
          setPatient(data.patient);
        })
        .catch((error) => {
          console.error("Error fetching doctor data:", error);
        });
    }
  }, [token]);

  const updatePatientDetail = async (field, value) => {
    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      // console.log("token userId", token, userId);
      const requestBody = {
        [field]: value,
        role: "patient"
      };

      const response = await axios.patch(
        `https://doctor-appointment-hpp0.onrender.com/patient/${userId}`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 200) {
        const updatedPatient = { ...patient, [field]: value };
        setPatient(updatedPatient);
        setEditingField(null);
        toast.success(`Successfully updated ${field}`);
      } else {
        console.error("Failed to update patient detail");
      }
    } catch (error) {
      if (error.response && error.response.status === 403) {
        toast.error("You don't have permission to update this field.");
      } else {
        console.error("Error updating patient detail:", error);
        toast.error(`Error updating ${field}`);
      }
    }
  };

  const openEditModal = (appointment) => {
    setEditAppointmentData(appointment);
    setEditModalOpen(true);
  };

  const closeEditModal = () => {
    setEditModalOpen(false);
  };

  const updateAppointmentData = async (updatedData) => {
    const token = localStorage.getItem("token");
    // console.log("token", token);
    const requestBody = {
      updatedData,
      role: "patient"
    };
    try {
      const response = await axios.patch(
        `https://doctor-appointment-hpp0.onrender.com/appointment/${editAppointmentData._id}`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.status === 200) {
        const updatedAppointments = appointments.map((appointment) =>
          appointment._id === editAppointmentData._id
            ? { ...appointment, ...updatedData }
            : appointment
        );
        setAppointments(updatedAppointments);
        setEditModalOpen(false);
        toast.success("Appointment updated successfully");
      } else {
        console.error("Failed to update appointment");
      }
    } catch (error) {
      console.error("Error updating appointment:", error);
      toast.error("Error updating appointment");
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
    // console.log("token", token);
    const requestBody = {
      status: newStatus,
      role: "patient"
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

  function formatTimeToAMPM(time) {
    const [hours, minutes] = time.split(":");
    let period = "AM";
    let formattedHours = parseInt(hours, 10);

    if (formattedHours >= 12) {
      period = "PM";
      if (formattedHours > 12) {
        formattedHours -= 12;
      }
    }

    return `${formattedHours}:${minutes} ${period}`;
  }

  const breadcrumbs = [
    { title: "Home", link: "/patient-dashboard" },
    { title: "Notifications", link: "/notification" }
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

return (
    <>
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
              <Link to={'/profile'}>
              <text>{patient
                ? `${patient.firstName} ${patient.lastName}`
                : "Loading..."}</text>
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
      <div style={{transform:'translateY(1em)'}}>
</div>
<div style={{marginTop:3+[em]}}>
    <div style={w100} className="span-dex">
      <SpanHead className="card-span-dex side-bar d-justify">
                <div style={w90}>
                <Break/>
                <div style={{marginTop:('7px')}}>
                <Link to={'/patient-dashboard'}>
                <div className="cd-00">
                    <text>Dashboard</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'/myappointment'}>
                <div className="cd-00">
                    <text>Appointments</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'/calender'}>
                <div className="cd-00">
                    <text>Calender</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'#'}>
                <div className="cd-00 cd-active">
                    <text>Notifications</text>
                </div>
                </Link>
                </div>
                <div style={{marginTop:('7px')}}>
                <Link to={'/consultation'}>
                <div className="cd-00">
                    <text>Consultation</text>
                </div>
                </Link>
                </div>
                <div className="cd-00">
                    <text>Reports</text>
                </div>
                <div className="cd-00">
                    <text>Analytics</text>
                </div>
                </div>
            </SpanHead>
            <SpanHead className="card-span-dex span-dex-main">
              <Break/>
            <Breadcrumb items={breadcrumbs} />
<div >

{appointments.length > 0 ? (
 <text className="semi-bold col-blue">
 {appointments.map((appointment, index) => (
     <text
       key={appointment._id}
       className={`semi-bold col-blue ${
         index % 2 === 0 ? "" : ""
       }`}
     >

<div className="patient-details card-alert d-center quick-actions d-center white-bg box-shadow-default" style={w100}>
    <div style={{
        width:('100%'),
        paddingRight:('1em'),
        paddingLeft:('1em')
        }}>
            <div className="notify-card flex">
            <div className="card-notify d-align">
            <span>
                <div className="user-label blue-outline d-center">📅</div>
            </span>
            </div>
            <div className="card-notify">
            <span>
            <text>
                <text className="semi-bold col-blue">
                    <text className="semi-bold">Dr. </text>
                    {`${appointment.doctor.firstName} ${appointment.doctor.lastName}`}
                </text>
                <br />
                <text>You booked an appointment with Dr.
                {`${appointment.doctor.firstName} ${appointment.doctor.lastName}`}
                </text>
                <br />
                <text className="primary-text" style={fsSmall}>
                    Appointment is scheduled for <text className="semi-bold">{appointment.appointmentDate}</text>
                </text>
            </text>
            </span>
            </div>
            <div className="card-notify d-cnter">
            <text className="primary-text" style={fsSmall}>
                <text className="right mr-2">moments ago</text> <br />
                <button className=" blue-bg right mr-1 mt-1"
                      onClick={() => openEditModal(appointment)}
                    >
                      <FsLarge size={1}>Edit</FsLarge>
                    </button>
                    <button className="right red-bg mr-1 mt-1"
                      onClick={() => deleteAppointment(appointment._id)}
                    >
                      <FsLarge size={1}>Canel</FsLarge>
                    </button>
            </text>
            </div>
            </div>
 </div>
  </div>
 </text>
 ))}
</text>
) : null}

  </div>
          {editModalOpen && (
            <EditAppointmentModal
              appointment={editAppointmentData}
              closeModal={closeEditModal}
              updateAppointment={updateAppointmentData}
            />
          )}
          <div className="blocker" onClick={hideSideBar}></div>
            </SpanHead>
        </div>
    </div>
    </>
  )
}

export default Notification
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
              <text>{doctor
                ? `${doctor.firstName} ${doctor.lastName}`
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
                <Link to={'/doctor-dashboard'}>
                <div className="cd-00">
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
                <Link to={'#'}>
                <div className="cd-00 cd-active">
                    <text>Notifications</text>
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
              <Break/>
            {/* <Breadcrumb items={breadcrumbs} /> */}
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
                    {`${appointment.patient.firstName} ${appointment.patient.lastName}`}<text className="semi-bold"> - Patient</text>
                </text>
                <br />
                <text>{`${appointment.patient.firstName} ${appointment.patient.lastName}`} booked an appointment with you.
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
  <div className="blocker" onClick={hideSideBar}></div>
            </SpanHead>
        </div>
    </div>
    </>
  )
}

export default Notification
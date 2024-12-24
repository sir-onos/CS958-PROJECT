import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg } from '../../Styles'
import menuIcon from '../../assets/icons/menu.svg'
import { Link } from "react-router-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarPlus,
  faSignOutAlt,
  faUserMd
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import DoctorCard from "../../components/Patient/DoctorCard";
import Breadcrumb from "../../components/Breadcrumb";
import Footer from "../../components/Footer";
import { AuthContext } from "../../Context/AuthContext";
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

const PatientDashboard = () => {
  const [patient, setPatient] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [totalAppointments, setTotalAppointments] = useState(0);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const { logout } = useContext(AuthContext);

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
    const fetchDoctors = async () => {
      try {
        const response = await axios.get(
          "https://doctor-appointment-hpp0.onrender.com/doctor/all",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        if (response.data.doctors) {
          setDoctors(response.data.doctors.reverse());
        }
      } catch (error) {
        console.error("Error fetching doctors:", error);
      }
    };

    const fetchTotalAppointments = async () => {
      const patientId = localStorage.getItem("userId");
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
          setTotalAppointments(data.appointment.length);
        }
      } catch (error) {
        console.error("Error fetching patient data:", error);
      }
    };

    fetchDoctors();
    fetchTotalAppointments();
  }, [token]);

  const breadcrumbs = [{ title: "Home", link: "/patient-dashboard" }];
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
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
                <Link to={'/notification'}>
                <div className="cd-00">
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
            <div className="container mx-auto max-w-screen-xl p-8 mt-12">
        <div className="mt-18 text-right flex items-center justify-end space-x-2 relative sm:mt-26 md:mt-26">
          <button
            className="blue-bg text-white font-bold px-4  focus:outline-none transition-transform duration-300 ease-in-out "
            onClick={() => {
              navigate("/myappointment");
            }}
          >
            My Appointment
            {totalAppointments > 0 && (
              <div className="absolute top-0 right-0 text-indigo-700 rounded-full w-6 h-6 flex items-center justify-center -mt-2 -mr-2 p-3 text-sm z-10 bg-white border-blue">
                {totalAppointments}
              </div>
            )}
          </button>
        </div>
        <Breadcrumb items={breadcrumbs} />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" style={{marginTop:10+[px]}}>
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      </div>
</SpanHead>
</div>
<div className="blocker" onClick={hideSideBar}></div>
    </>
  );
};

export default PatientDashboard;

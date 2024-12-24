import React, { useContext, useEffect, useState } from "react";
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg, Input } from '../../Styles'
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


const PatientProfile = () => {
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

  const breadcrumbs = [
    { title: "Home", link: "/patient-dashboard" },
    { title: "Profile", link: "/profile" }
  ];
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
  <SpanHead></SpanHead>
<SpanHead className="card-span-dex span-dex-main span-profile">
  <Break/><Break/><Break/>
<Breadcrumb items={breadcrumbs} />
<div className="patient-details quick-actions mgtp-1 d-center white-bg box-shadow-default" style={w100}>
<div style={w100}>
<div className="">
<div style={w95} className='d-center mg-auto'>
                        <div className="det-00" style={w100}>
                        <div style={{paddingLeft:10+[px],paddingRight:10+[px]}}>
                            {/* <Link to={'/dashboard'} className="col-blue" size={1}>Dashboard </Link> */}
                        <FsReg className="semi-bold" size={1.5}>Account Settings</FsReg>
                        <br />
                        </div>
                        </div>
                        <div className="right">
                        <div style={{paddingRight:10+[px]}}>
                        <div className='menu-item'>
                          <Link to={'/login'}>
                          <text className='col-blue semi-bold'>Logout</text>
                          </Link>
                          </div>
                          </div>
                        </div>
                    </div>
                    <hr style={{marginTop:('10px')}}/>
                    <div style={w95} className='d-center mg-auto'>
                    <div className="det-00" style={w100}>
                    <div style={{paddingLeft:10+[px],paddingRight:10+[px],marginTop:('10px')}}>
                    <FsReg className="semi-bold" size={1.1}>User Information</FsReg>
                    <Break/>
                    <FsReg className="primary-text lnh-50" size={.95}>
                        Here you can see private information about yourself. <Break/>
                        Only your admin can edit and delete the information below.
                    </FsReg>
                    <Break/>
                    <Break/>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="md:col-span-1 flex items-center">
                {patient ? (
                  <div>
                    <h2 className="text-2xl font-semibold mb-2 text-blue-600">
                     <text className="text black">Hi</text> {patient.firstName} {patient.lastName}
                    </h2>
                    {/* Edit icon and logic for First Name */}
                    {editingField === "firstName" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="text"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("firstName", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">First Name:</text>
                        <text className="text-lg ml-2">{patient.firstName}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("firstName");
                            setEditedValue(patient.firstName);
                          }}
                        >
                          <text class="col-white">Edit</text>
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
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("lastName", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">Last Name:</text>
                        <text className="text-lg ml-2">{patient.lastName}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("lastName");
                            setEditedValue(patient.lastName);
                          }}
                        >
                          <text class="col-white">Edit</text>
                        </button>
                      </div>
                    )}
                    {/* Email */}
                    {editingField === "email" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="email"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("email", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">Email:</text>
                        <text className="text-lg ml-2">{patient.email}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("email");
                            setEditedValue(patient.email);
                          }}
                        >
                          <text class="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Gender */}
                    {editingField === "gender" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="radio"
                          value="male"
                          checked={editedValue === "male"}
                          onChange={() => setEditedValue("male")}
                        />
                        <label className="ml-2">Male</label>
                        <input
                          type="radio"
                          value="female"
                          checked={editedValue === "female"}
                          onChange={() => setEditedValue("female")}
                        />
                        <label className="ml-2">Female</label>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("gender", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">Gender:</text>
                        <text className="text-lg ml-2">{patient.gender}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("gender");
                            setEditedValue(patient.gender);
                          }}
                        >
                          <text class="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Date of Birth */}
                    {editingField === "dateOfBirth" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="date"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("dateOfBirth", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">Date of Birth:</text>
                        <text className="text-lg ml-2">{patient.dateOfBirth}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("dateOfBirth");
                            setEditedValue(patient.dateOfBirth);
                          }}
                        >
                          <text class="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Contact Number */}
                    {editingField === "contactNumber" ? (
                      <div className="flex items-center mb-4">
                        <input
                          type="tel"
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        />
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("contactNumber", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">Contact Number:</text>
                        <text className="text-lg ml-2">{patient.contactNumber}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("contactNumber");
                            setEditedValue(patient.contactNumber);
                          }}
                        >
                          <text class="col-white">Edit</text>
                        </button>
                      </div>
                    )}

                    {/* Blood Group */}
                    {editingField === "bloodGroup" ? (
                      <div className="flex items-center mb-4">
                        <select
                          value={editedValue}
                          onChange={(e) => setEditedValue(e.target.value)}
                        >
                          <option value="A+">A+</option>
                          <option value="A-">A-</option>
                          <option value="B+">B+</option>
                          <option value="B-">B-</option>
                          <option value="O+">O+</option>
                          <option value="O-">O-</option>
                          <option value="AB+">AB+</option>
                          <option value="AB-">AB-</option>
                        </select>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() =>
                            updatePatientDetail("bloodGroup", editedValue)
                          }
                        >
                          <text class="col-white">Save</text>
                        </button>
                        <button
                          className="edit-action-btn red-bg ml-2"
                          onClick={() => {
                            setEditingField(null);
                            setEditedValue("");
                          }}
                        >
                          <text class="col-white">Cancel</text>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center mb-4">
                        <text className="text-lg semi-bold">Blood Group:</text>
                        <text className="text-lg ml-7">{patient.bloodGroup}</text>
                        <button
                          className="edit-action-btn text-blue-600 ml-2"
                          onClick={() => {
                            setEditingField("bloodGroup");
                            setEditedValue(patient.bloodGroup);
                          }}
                        >
                          <text class="col-white">Edit</text>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <text className="text-lg">Loading patient data...</text>
                )}
              </div>

              <div className="md:col-span-1">
                <div className="mx-auto relative overflow-hidden" style={{marginTop:('-2em'),overflow:('hidden'), borderRadius:('40em')}}>
                  <img
                    src={
                      patient
                        ? patient.gender === "female"
                          ? "https://t4.ftcdn.net/jpg/06/14/96/05/360_F_614960515_mQsF7nS1r3qZ9eCHzqJ5cyCxmjsfJOCQ.jpg"
                          : "https://img.freepik.com/premium-photo/smiling-bearded-man-doctor-avatar-uniform-with-stethoscope-healthcare-medicine-concept-3d-realistic-cartoon-male-character-vector-illustration-isolated-white-background_1254992-238249.jpg"
                        : ""
                    }
                    alt={
                      patient ? `${patient.firstName} ${patient.lastName}` : ""
                    }
                    className="w-96 h-96 object-cover mix-blend-multiply"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-50 hover:bg-opacity-70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <text className="text-white text-lg font-semibold">
                      View Profile
                    </text>
                  </div>
                </div>
              </div>
              </div>
                    </div>
                    </div>
                    </div>
          </div>
  </div>
  </div>
  <Break/><Break/><Break/>
  <Footer />
</SpanHead>
</div>
<div className="blocker" onClick={hideSideBar}></div>
  </>
  );
};

export default PatientProfile;

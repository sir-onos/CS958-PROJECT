import React, { useState, useEffect, useContext } from "react";
import menuIcon from '../../assets/icons/menu.svg'
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { AuthContext } from "../../Context/AuthContext";
// import Consult from '../Consultation/src/app/layout'
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg, ListIndicator, CardList } from '../../Styles'
function ConsultationInterface() {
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

  const breadcrumbs = [
    { title: "Home", link: "/patient-dashboard" },
    { title: "Calender", link: "/calender" }
    ];
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

    const pec = '%'
    const px = 'px'
    const vmin = 'vmin'
    const vmax = 'vmax'
    const em = 'em'
    const Break = 'br'
    const w90 = {
        width:90+[pec]
      }
      const w95 = {
        width:95+[pec]
      }
      const w100 = {
        width:100+[pec]
      }
      const mgAuto = {
        margin:'0 auto'
      }
      const fsMed = {
        fontSize:1.5+[em]
      }
      const fsReg = {
        fontSize:1.2+[em]
      }
      const fsNormal = {
        fontSize:.9+[em]
      }
      const fsLarge = {
        fontSize:2+[em]
      }
      const fsSmall = {
        fontSize:.85+[em]
      }
      const link = {
        textDecoration:'none'
      }
      const left = {
        float:'left'
      }
      const right = {
        float:'right'
      }
      const cardLinks = {
        float:'left',
        paddingLeft:1.5+[em],
        paddingRight:1.5+[em],
        cursor:'pointer'
      }
      const infoContainer = {
        paddingTop:2.5+[em],
        paddingBottom:3+[em],
      }
      const cardInfo = {
        float:'left',
        width:'50%'
      }
      const cardList = {
        float:'left'
      }
      const listIndicator = {
        width:.7+[em],
        height:.7+[em],
        // transform: 'translateY'+'('+0+[px]+')',
        borderRadius:2+[em]
      }
    const mainHead = {
        width:100+[pec],
        paddingTop:1+[em],
        paddingBottom:1+[em],
        background:'#f8f9fa'
    }
    const spanHead = {
        float:'left'
    }
    const padText = {
        width: 100+[pec],
        paddingTop:7+[px],
        paddingBottom:7+[px],
        borderRadius:5+[px]
    }
    const padText_2 = {
        width: 100+[pec],
        paddingTop:7+[px],
        marginLeft:2+[pec],
        paddingBottom:7+[px],
        borderRadius:5+[px]
    }
    const searchBar = {
      height:2+[em],
        marginLeft:1+[em],
        borderRadius:8+[px]
    }
    const cardSearch = {
        float:'left',
        height:100+[pec]
    }
    const toggleItems = {
        paddingTop:4+[px],
        paddingBottom:4+[px],
        paddingLeft:8+[px],
        paddingRight:8+[px],
        borderRadius:5+[px],
        float:'left'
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
                <Link to={'/notification'}>
                <div className="cd-00">
                    <text>Notifications</text>
                </div>
                </Link>
                </div>
                <div className="cd-00 cd-active">
                    <text>Consultaion</text>
                </div>
                <div className="cd-00">
                    <text>Reports</text>
                </div>
                <div className="cd-00">
                    <text>Analytics</text>
                </div>
                </div>
            </SpanHead>
            <SpanHead className="card-span-dex span-dex-main span-dex-calender">
                <Break/><Break/>
                <div className="d-center">
<div style={w100} className="patent">
<div style={w100} className="d-center">
<div style={w95}>
        <div className="pcl white-bg lab-view" style={spanHead}>
            <div className="d-center" style={w100}>
                <div className="video-consultation-area d-center">
                {/* <text className="primary-text" style={fsNormal}>
                Video Consultation Area
                </text> */}
                  {/* <Consult/> */}
                </div>
            </div>
        <Break/>
        <div className="d-center">
        <div className="patient-rec-details ps-det d-center" style={w95}>
        <div style={w95}>
        <Break/>
             <text className="bold">Notes</text>
                <div className="custom-dex-inner" style={{marginTop:5+[px]}}>
                <textarea name="notes" id="notes"></textarea>
                </div>
                <Break/>
        </div>
          </div>
        </div>
        </div>
        <div className="pcl d-center white-bg" style={spanHead}>
        <div style={w95}>
            <div style={padText} className="d-center pad-text">
                <div style={w90}>
                <text className="primary-text" style={fsNormal}>
                <text className="bold">Patient Information</text> <Break/>
                <div style={{marginTop:5+[px]}}>
                <text className="primary-text" style={fsSmall}>
                Age: 45 | Gender: Male | Blood Group: O+<Break/>
                Allergies: Penicillin <Break/>
                Last Visit: March 15, 2024
                </text>
                </div>
                </text>
                </div>
            </div>
            <Break/>
        <div className="d-center" style={w100}>
            <div style={w100}>
            <div className="patient-rec-details ps-det d-align" style={w95}>
              <div className="tab-extra d-center blue-bg ml-0">
                 <text style={fsNormal}>Prescribe</text>
              </div>
              <div className="tab-extra d-center green-bg">
                <text style={fsNormal}>OrderTest</text>
              </div>
              <div className="tab-extra d-center yellow-bg">
                <text style={fsNormal}>Refer</text>
              </div>
              </div>
                <Break/>
                <div className="d-center">
                        <div className="toggle-pager" style={{padding:5+[px]}}>
                            <div className="tg-00 toggle-pager-active" style={toggleItems}>
                                <text style={fsNormal}>History</text>
                            </div>
                            <div className="tg-00" style={toggleItems}>
                            <text style={fsNormal}>Vitals</text>
                            </div>
                            <div className="tg-00" style={toggleItems}>
                            <text style={fsNormal}>Documents</text>
                            </div>
                            <div className="tg-00" style={toggleItems}>
                            <text style={fsNormal}>Tests</text>
                            </div>
                        </div>
                        </div>
                    <Break/>
                    <div className="d-center" style={w100}>
                            <div style={w100}>
           <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator'></div>
              </div>
              <div style={padText_2} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">Previous Consultation</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        Dr. Smith - General Checkup
                        </text>
                        </text>
                        </div>
                    </div>
           </div>
           <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator green-bg'></div>
              </div>
              <div style={padText_2} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">Blood Test Results</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        All values within normal range
                        </text>
                        </text>
                        </div>
                </div>
           </div>
            </div>
        </div>
            </div>
        </div>
        <Break/><Break/>
            <Break/>
            <div style={padText} className="d-center pad-text">
            <div style={w95}>
            <div className="tab-extra d-center red-bg">
                 <text style={fsNormal}>Emergency Referral</text>
              </div>
              <div className="tab-extra d-center blue-bg">
                <text style={fsNormal}>Schedule Follow-up</text>
              </div>
            </div>
            </div>
            </div>
        </div>
</div>
</div>
</div>
</div>
            </SpanHead>
</div>
<div className="blocker" onClick={hideSideBar}></div>

</>
  );
}

export default ConsultationInterface;
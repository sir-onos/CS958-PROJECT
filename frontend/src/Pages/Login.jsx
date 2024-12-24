import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContext } from "../Context/AuthContext";
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg, ListIndicator, CardList, InfoContainer, CardInfo, LoginPortal, FsSmall, Input  } from '../Styles'
import menuIcon from '../assets/icons/menu.svg'

const Login = () => {
  const pec = '%'
  const px = 'px'
  const vmin = 'vmin'
  const vmax = 'vmax'
  const em = 'em'
  const Break = 'br'

  const split = {
    float:'left',
    width:50+[pec]
  }

  const checkbox = {
    transform: 'translateY'+'('+.5+[px]+')',
  }
  const left = {
    float:'left'
  }

  const w90 = {
    width:90+[pec]
  }

  const w100 = {
    width:100+[pec]
  }

  const w95 = {
    width:95+[pec]
  }

  const cardLinks = {
    float:'left',
    paddingLeft:1.5+[em],
    paddingRight:1.5+[em],
    cursor:'pointer'
  }

  const fsMed = {
    fontSize:1.5+[em]
  }
  
  const radio = {
    transform: 'translateY(-3.8px)'
  }
  
  const history = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "patient"
  });
  const { login } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(false);
  // console.log("login", login);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // console.log("handleInputChange", name, value);
    setFormData({ ...formData, [name]: value });
  };

  const handleRoleChange = (e) => {
    // console.log("Role change", e.target.value);
    setFormData({ ...formData, role: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(
        `https://doctor-appointment-hpp0.onrender.com/${formData.role}/login`,
        formData
      );

      if (response.data.status) {
        toast.success("Login successful!");
        // console.log("UserId: " + response.data.userId, response.data);
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("userId", response.data.userId);

        if (formData.role === "patient") {
          history("/patient-dashboard");
          login();
        } else if (formData.role === "doctor") {
          history("/doctor-dashboard");
          login();
        } else if (formData.role === "admin") {
          history("/admin-dashboard");
          login();
        }
      } else {
        toast.error("Login failed. Please check your credentials.");
      }
    } catch (error) {
      console.error("Error logging in:", error);
      toast.error(
        "An error occurred while logging in. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };
  function showMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:1;visibility:visible;transform:translateY(0)')
    document.querySelector('.menu-item').addEventListener('click', hideMenu)
  }
  function hideMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:0;visibility:hidden;transform:translateY(5px)')
  }
  return (
    <div className="d-jusify items-center">
          <MainHead className='main-head doctor-main-head d-center'>
        <div style={w90} className='d-align'>
          <div className='card-head d-align'>
            <text className='heavy col-blue' style={fsMed}>Flash Health🩺</text>
          </div>
          <div className='card-head d-justify-end'>
            <div style={cardLinks} className='d-align hidden'>
              <a href='#'>
              <text>About</text>
              </a>
            </div>
            <div style={cardLinks} className='d-align hidden'>
            <a href='#'>
              <text>Features</text>
              </a>
            </div>
            <div style={cardLinks} className='d-align hidden'>
            <a href='#'>
              <text>Contact</text>
              </a>
            </div>
            <div style={cardLinks} className='d-align hidden pdr-0'>
            <Link to="/" className="col-blue semi-bold">
            <button className='btn-primary d-center'>
                <text>Signup</text>
              </button>
            </Link>
            </div>
            <div style={cardLinks} className='menu d-align pdr-0'>
              <div className='menu-bar d-center' onMouseEnter={showMenu}onPointerEnter={showMenu}>
                <img src={menuIcon} alt={'fa-menu'} />
              </div>
            </div>
          </div>
        </div>
</MainHead>
 <div className='card-menu'onMouseLeave={hideMenu}
 onPointerLeave={hideMenu}>
        <div className='menu-item'>
        <text className="primary-text">About</text>
        </div>
        <div className='menu-item'>
        <text className="primary-text">Features</text>
        </div>
        <Link to={'/'}>
    <div className='menu-item'>
  <text className="primary-text">Signup</text>
  </div>
  </Link>
      </div>
      <InfoContainer className='info-container d-align'>
        <CardInfo className='card-info d-center'>
          <div>
            <FsLarge className='bold' size={1.7}>
            Revolutionizing<Break/> Healthcare Delivery
            </FsLarge>
           <Break/><Break/><Break/>
           <div className='service-list d-align'>
              <CardList className='card-list d-align'>
                 <ListIndicator className='li-indicator'></ListIndicator>
              </CardList>
              <CardList className='card-list d-align'>
                <text className="primary-text">Virtual Consultations</text>
              </CardList>
           </div>
           <div className='service-list d-align'>
              <CardList className='card-list d-align'>
                 <ListIndicator className='li-indicator'></ListIndicator>
              </CardList>
              <CardList className='card-list d-align'>
                <text className="primary-text">Secure Patient Records</text>
              </CardList>
           </div>
           <div className='service-list d-align'>
              <CardList className='card-list d-align'>
                 <ListIndicator className='li-indicator'></ListIndicator>
              </CardList>
              <CardList className='card-list d-align'>
                <text className="primary-text">Integrated Pharmacy Services</text>
              </CardList>
           </div>
           <div className='service-list d-align'>
              <CardList className='card-list d-align'>
                 <ListIndicator className='li-indicator'></ListIndicator>
              </CardList>
              <CardList className='card-list d-align'>
                <text className="primary-text">Real-time Test Results</text>
              </CardList>
           </div>
          </div>
        </CardInfo>
        <CardInfo className='card-info d-justify d-align-start'>
            <LoginPortal className='login-portal'>
                <form onSubmit={handleSubmit}>
                                <FsReg size={1.5} className='bold'>Doctor Login</FsReg>
                <Break/>
                <FsSmall className="primary-text lnh-2">Access your professional dashboard</FsSmall>
                <Break/>
                <div className="flex items-center space-x-4 mt-5">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="role"
                        value="patient"
                        style={radio}
                        checked={formData.role === "patient"}
                        onChange={handleRoleChange}
                        className="mr-2 -mt-2"
                      />
                      <span className="text-sm font-bold -mt-2">
                        Patient
                      </span>
                    </label>
      
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="role"
                        value="doctor"
                        style={radio}
                        checked={formData.role === "doctor"}
                        onChange={handleRoleChange}
                        className="mr-2 -mt-2"
                      />
                      <span className="text-sm font-bold -mt-2">
                        Doctor
                      </span>
                    </label>
      
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="role"
                        value="admin"
                        style={radio}
                        checked={formData.role === "admin"}
                        onChange={handleRoleChange}
                        className="mr-2 -mt-2"
                      />
                      <span className="text-sm font-bold -mt-2">
                        Admin
                      </span>
                    </label>
                  </div>
                <div style={w100}>
                  <Input 
                  type='email'
                  name="email"
                  placeholder='Email'
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={{marginTop:10+[px]}}
                  /><Break/>
                  <Input 
                  type='password'
                  name="password"
                  placeholder='Password'
                  value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
                <Break/>
                <div>
                <div style={split}>
                  <div className='service-list d-align' style={{transform:'translateY(2px)'}}>
                    <div style={left} className='d-align'>
                      <input type='checkbox' style={checkbox}/>
                    </div>
                    <div style={left} className='check-list d-align'>
                      <FsSmall className='primary-text'>Remember me</FsSmall>
                    </div>
                  </div>
                </div>
                  <div style={split} className='d-justify-end'>
                    <a href='#'>
                    <FsSmall className='col-blue semi-bold'>Forgot Password?</FsSmall>
                    </a>
                  </div>
                </div>
                <Break/>
                <button className='login-btn mt-3'>
                  <text >Login</text>
                </button>
                <Break/><Break/>
                <div style={w100} className='d-center'>
                  <div>
                  <FsSmall className="primary-text lnh-2">Need help?
                    <a href='#'><text className='col-blue semi-bold'> Conatct Support</text></a>
                  </FsSmall>
                  </div>
                </div>
              </form>
            </LoginPortal>
        </CardInfo>
      </InfoContainer>
      <Break/>
      <div style={w100} className='d-center foot'>
        <footer style={w90}>
          <FsSmall className='primary-text'>© 2024 Flash Health. All rights reserved.</FsSmall>
        </footer>
      </div>
      <Break/>
    </div>
  );
};

export default Login;

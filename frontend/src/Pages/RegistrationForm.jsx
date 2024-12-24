import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { MainHead, StatusIndicator, SpanHead, FsLarge, FsReg, ListIndicator, CardList, InfoContainer, CardInfo, LoginPortal, FsSmall, Input  } from '../Styles'
import menuIcon from '../assets/icons/menu.svg'
import "react-toastify/dist/ReactToastify.css";

const RegistrationForm = () => {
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

  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    dateOfBirth: "",
    gender: "",
    contactNumber: "",
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: ""
    },
    bloodGroup: "",
    specialty: "",
    clinicLocation: "",
    workingHours: "",
    about: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleRoleChange = (e) => {
    setRole(e.target.value);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      setFormData({
        ...formData,
        address: {
          ...formData.address,
          [name.substring(8)]: value
        }
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.post(
        role === "doctor"
          ? "https://doctor-appointment-hpp0.onrender.com/doctor/register"
          : "https://doctor-appointment-hpp0.onrender.com/patient/register",
        formData
      );
      // console.log("formData", response.data);
      if (response.data.status) {
        toast.success("Registration successful!");
        navigate("/login");
      } else {
        toast.error("Registration failed. Please try again.");
      }
    } catch (error) {
      console.error("Error registering user:", error);
      toast.error(
        "An error occurred while registering. Please try again later."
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
      <Link to="/login" className="col-blue semi-bold">
      <button className='btn-primary d-center'>
          <text>Login</text>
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
    <Link to={'/login'}>
    <div className='menu-item'>
  <text className="primary-text">Login</text>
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
      <LoginPortal className='login-portal' style={{
        height:26+[em],
        overflowY:'scroll'
      }}>
          <form  onSubmit={handleSubmit}
          className={`mb-4 ${role === "doctor" ? "hidden" : ""} form-patient`}>
          <FsReg size={1.5} className='bold'>Doctor Signup</FsReg>
          <Break/>
          <FsSmall className="primary-text lnh-2">Create an account to access your dashboard</FsSmall>
          <Break/>
            <div className="flex items-center space-x-4 mt-5">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="patient"
                  style={radio}
                  className="mr-2 -mt-2"
                  checked={role === "patient"}
                  onChange={handleRoleChange}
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
                  checked={role === "doctor"}
                  onChange={handleRoleChange}
                  className="mr-2 -mt-2"
                />
                <span className="text-sm font-bold -mt-2">
                  Doctor
                </span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sign">
            {[
              { label: "First Name", name: "firstName", type: "text" },
              { label: "Last Name", name: "lastName", type: "text" },
              { label: "Email", name: "email", type: "email" },
              { label: "Password", name: "password", type: "password" },
              { label: "Date of Birth", name: "dateOfBirth", type: "date" },
              { label: "Contact Number", name: "contactNumber", type: "tel" }
            ].map((field) => (
              <div key={field.name} className="mt-2">
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleInputChange}
                  className="rounded-lg py-2 px-3 text-gray-700 placeholder-gray-400"
                  placeholder={`Enter ${field.label}`}
                  required
                />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mb-4">
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className={`w-fullrounded-lg mt-5 py-2 px-3 focus:outline-none focus:border-indigo-700 text-gray-700 placeholder-gray-400`}
              >
                <option value="" disabled>
                  Select your gender
                </option>
                {["male", "female", "other"].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleInputChange}
                className={`w-full  rounded-lg py-2 px-3 mt-5 focus:outline-none focus:border-indigo-700 text-gray-700 placeholder-gray-400`}
              >
                <option value="" disabled>
                  Select your blood group
                </option>
                {[
                  "A+",
                  "A-",
                  "B+",
                  "B-",
                  "AB+",
                  "AB-",
                  "O+",
                  "O-",
                  "Other"
                ].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <Break/>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "Street", name: "street", type: "text" },
              { label: "City", name: "city", type: "text" },
              { label: "State", name: "state", type: "text" },
              { label: "Postal Code", name: "postalCode", type: "text" }
            ].map((field) => (
              <div key={field.name} className="mb-4">
                <input
                  type={field.type}
                  name={field.name}
                  value={
                    field.name.startsWith("address.")
                      ? formData.address[field.name.split(".")[1]]
                      : formData[field.name]
                  }
                  onChange={handleInputChange}
                  className="w-full rounded-lg py-2 px-3 focus:outline-none text-gray-700 placeholder-gray-400"
                  placeholder={`Enter ${field.label}`}
                  required
                />
              </div>
            ))}
          </div>
          <div className="text-center">
            <button
              type="submit"
              className="blue-bg text-white font-bold py-2 px-6 mt-1 w-full transform transition-transform duration-300 ease-in-out"
              disabled={isLoading}
            >
              {isLoading ? "Registering..." : "Register as Patient"}{" "}
            </button>
          </div>
          <Break/>
          <div style={w100} className='d-center'>
            <div>
            <FsSmall className="primary-text lnh-2">Need help?
              <a href='#'><text className='col-blue semi-bold'> Conatct Support</text></a>
            </FsSmall>
            </div>
          </div>
        </form>
        <form
          onSubmit={handleSubmit}
          className={`mb-4 ${role === "doctor" ? "" : "hidden"} form-doctor`}
        >
          <FsReg size={1.5} className='bold'>Doctor Singnup</FsReg>
          <Break/>
          <FsSmall className="primary-text lnh-2">Create an account to access your dashboard</FsSmall>
          <Break/>
            <div className="flex items-center space-x-4 mt-5">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="role"
                  value="patient"
                  style={radio}
                  className="mr-2 -mt-2"
                  checked={role === "patient"}
                  onChange={handleRoleChange}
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
                  checked={role === "doctor"}
                  onChange={handleRoleChange}
                  className="mr-2 -mt-2"
                />
                <span className="text-sm font-bold -mt-2">
                  Doctor
                </span>
              </label>
            </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{marginTop:(10+[px])}}>
            {[
              { label: "First Name", name: "firstName", type: "text" },
              { label: "Last Name", name: "lastName", type: "text" },
              { label: "Email", name: "email", type: "email" },
              { label: "Password", name: "password", type: "password" },
              { label: "Specialty", name: "specialty", type: "text" },
              {
                label: "Clinic Location",
                name: "clinicLocation",
                type: "text"
              },
              { label: "Contact Number", name: "contactNumber", type: "tel" },
              { label: "Working Hours", name: "workingHours", type: "text" }
            ].map((field) => (
              <div key={field.name} className="mb-4">
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleInputChange}
                  className="w-full rounded-lg py-2 px-30 text-gray-700 placeholder-gray-400"
                  placeholder={`Enter ${field.label}`}
                  required
                />
              </div>
            ))}
          </div>
          <div className="mb-4">
            <textarea
              name="about"
              value={formData.about}
              onChange={handleInputChange}
              className="w-full rounded-lg py-2 px-30 text-gray-700 placeholder-gray-400"
              placeholder="Tell us about yourself"
              rows="4"
            ></textarea>
          </div>
          <div className="text-center">
            <button
              type="submit"
              className="blue-bg text-white font-bold py-2 px-6 mt-0 w-full transform transition-transform duration-300 ease-in-out"
              disabled={isLoading}
            >
              {isLoading ? "Registering..." : "Register as Doctor"}{" "}
            </button>
          </div>
          <div className="text-center mt-4">
            <span className="text-black">Already registered?</span>{" "}
            <Link to="/login" className="col-blue font-bold">
              Login here.
            </Link>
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

export default RegistrationForm;

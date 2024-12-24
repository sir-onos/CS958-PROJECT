import { useState } from 'react';
import axios from 'axios';
import {toast} from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Link } from "react-router-dom"
import menuIcon from '../assets/icons/menu.svg'
import { MainHead } from "../Styles"

import { LoginPortal, InfoContainer, CardInfo, FsLarge, FsReg, FsSmall, CardList, ListIndicator } from '../Styles'

export const Register = () => {
  const navigate = useNavigate()
const [data, setData] = useState({
    name: '',
    email: '',
    password: '',
})

    const pec = '%'
    const px = 'px'
    const em = 'em'
    const Break = 'br'

  const w100 = {
    width:100+[pec]
  }

  const w90 = {
    width:90+[pec]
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

  const input = {
    outline:0,
    width:100+[pec],
    height:2.5+[em],
    textIndent:1+[em],
    borderRadius:7+[px]
  }

  function hideMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:0;visibility:hidden;transform:translateY(5px)')
  }
  function showMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:1;visibility:visible;transform:translateY(0)')
    document.querySelector('.menu-item').addEventListener('click', hideMenu)
  }
  function hideMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:0;visibility:hidden;transform:translateY(5px)')
  }

    const registerUser = async (e) => {
        e.preventDefault();
        const {name, email, password} = data
        try {
          const {data} = await axios.post('/register', {
            name, email, password
          })
          if(data.error) {
            toast.error(data.error)
          } else {
            setData({})
            toast.success('Login Successfull. Welcome!')
            navigate('/login')
          }
        } catch (error) {
          console.log(error)
        }
    }

  return (
    <div className='Landing'>
      <MainHead className='main-head'>
        <div style={w90} className='d-align'>
          <div className='card-head d-align'>
            <text className='heavy col-blue absolute' style={fsMed}>Flash Health🩺</text>
          </div>
          <div className='card-head d-justify-end'>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'#'}><text>About</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'#'}><text>Features</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden pdr-0'>
            <Link to={'/login'}>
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
      <div className='card-menu' onMouseLeave={hideMenu}onPointerLeave={hideMenu}>
        <Link to={'#'}>
        <div className='menu-item'>
        <text className='primary-text'>About</text>
        </div>
        </Link>
        <Link to={'#'}>
        <div className='menu-item'>
        <text className='primary-text'>Features</text>
        </div>
        </Link>
        <Link to={'/login'}>
        <div className='menu-item'>
        <text className='primary-text'>Login</text>
        </div>
        </Link>
      </div>
      <InfoContainer className='info-container d-align'>
        <CardInfo className='card-info d-center'>
          <div>
            <FsLarge size={2} className='bold'>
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
        <form action="" onSubmit={registerUser}>
        <LoginPortal className='login-portal'>
                <FsReg size={1.3} className='bold'>Doctor Signup</FsReg>
                <Break/>
                <FsSmall className="primary-text lnh-2">Signup to access your doctor dashboard</FsSmall>
                <Break/><Break/>
                <div style={w100}>
                <input type='text' style={input} placeholder='Full name' value={data.name} onChange={(e)=>setData({...data, name: e.target.value})} />
                
                <input type='email' style={input} placeholder='doctor@example.com' value={data.email} onChange={(e)=>setData({...data, email: e.target.value})} />
                  
                <input type='password' style={input} placeholder='Password' value={data.password} onChange={(e)=>setData({...data, password: e.target.value})} />
                </div>
                <Break/>
                <button type='submit' className='login-btn'>
                  <text >Signup</text>
                </button>
                <Break/><Break/>
                <div style={w100} className='d-center'>
                  <div>
                  <FsSmall className="primary-text lnh-2">Need help?
                    <text className='col-blue semi-bold'> Conatct Support</text>
                  </FsSmall>
                  </div>
                </div>
            </LoginPortal>
            <Break/>
        </form>
        </CardInfo>


      </InfoContainer>
      <div style={w100} className='d-justify-start foot'>
        <footer style={{padding:'.9em 0 10px 2em'}}>
          <FsSmall className='primary-text'>© 2024 Flash Health. All rights reserved.</FsSmall>
        </footer>
      </div>
    </div>
  )
}

export default Register
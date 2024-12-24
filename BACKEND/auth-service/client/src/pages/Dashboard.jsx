import React from 'react'
import { useContext } from 'react'
import { UserContext } from '../../context/userContext'
import { Link } from "react-router-dom"
import menuIcon from '../assets/icons/menu.svg'
import { MainHead } from "../Styles"
import { StatusIndicator, SpanHead } from '../Styles'
import DoctorDashboard from './subpages/Doctor dashboard/Dashboard'


export const Dashboard = () => {
    const pec = '%'
    const px = 'px'
    const em = 'em'
    const Break = 'br'
  
  const w90 = {
    width:90+[pec]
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

    const {user} = useContext(UserContext)
  return (
    <div>
<div style={{transform:'translateY(4em)'}}>
<div className='card-menu' onMouseLeave={hideMenu}onPointerLeave={hideMenu}>
        <div className='menu-item'>
        <text className='primary-text' onClick={showSideBar}>Menu</text>
        </div>
        <Link to={'#'}>
        <div className='menu-item'>
        <text className='primary-text'>About</text>
        </div>
        </Link>
        <Link to={'/profile'}>
        <div className='menu-item'>
        <text className='primary-text'>Profile</text>
        </div>
        </Link>
        <Link to={'/'}>
        <div className='menu-item'>
        <text className='primary-text'>Logout</text>
        </div>
        </Link>
      </div>
</div>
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
              <text>{!!user && (<>{user.name} </>)}</text>
              </Link>
              <div className='d-justify-end'>
              <StatusIndicator/>
              </div>
            </div>
            <div style={cardLinks} className='d-align hidden pdr-0'>
            <Link to={'/'}>
              <button className='btn-primary d-center'>
                <text>Logout</text>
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
<Break/>
<Break/>
   
      <div style={{marginTop:1+[em]}}>
      <div style={w100} className="span-dex">
            <SpanHead className="card-span-dex side-bar d-justify">
                <div style={w90}>
                <Break/>
                <div className="cd-00">
                <text>Dashboard</text>
                </div>
                <div className="cd-00 cd-active">
                    <text>Patient Queue</text>
                </div>
                <div className="cd-00">
                    <text>Appointments</text>
                </div>
                <div className="cd-00">
                    <text>Calendar</text>
                </div>
                <div className="cd-00">
                    <text>Patient Records</text>
                </div>
                <div className="cd-00">
                    <text>Prescriptions</text>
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
                <DoctorDashboard/>
            </SpanHead>
        </div>
        
        <div className="blocker" onClick={hideSideBar}></div>
      </div>
    </div>
  )
}

export default Dashboard
import React from "react";
import menuIcon from './icons/menu.svg'
import Dashboard from "./subpages/Patient dashboard/dashboard";
// import Dropdown from 'react-bootstrap/Dropdown';

function PatientDashboard() {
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
        fontSize:1.3+[em]
      }
      const fsNormal = {
        fontSize:1+[em]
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
      const mainHead = {
        width:100+[pec],
        paddingTop:1+[em],
        paddingBottom:1+[em],
        background:'#f8f9fa',
    }
    const spanHead = {
        float:'left',
        width:50+[pec]
    }
    const cardLinks = {
      float:'left',
      paddingLeft:1.5+[em],
      paddingRight:1+[em],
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
      return (
        <div className="patient-record">
          <div className="blocker" onClick={hideSideBar}></div>
            <div className='main-head doctor-main-head d-center' style={mainHead}>
            <div style={w95} className="d-align">
            <div style={spanHead}>
           <text className='bold'>TeleMed Professional Portal - Patient Records</text>
           </div>
            <div style={spanHead} className="d-justify-end non-visible">
            <button className='btn-primary d-center green-bg bdr-full' style={{marginRight:1+[em]}}>
                <text>Online</text>
            </button>
            <button className='btn-primary d-center bdr-full non-visible'>
                <text>Profile</text>
            </button>
            </div>
            <div style={cardLinks} className="d-center span-menu" onMouseEnter={showMenu}onPointerEnter={showMenu}>
           <img src={menuIcon} alt="" />
           </div>
            </div>
        </div>
        <div className='card-menu'onMouseLeave={hideMenu}onPointerLeave={hideMenu}>
        <div className='menu-item toggle-menu' onClick={showSideBar}>
        <text className="primary-text">menu</text>
        </div>
        <div className='menu-item'>
        <text className="primary-text">Online</text>
        </div>
        <div className='menu-item'>
        <text className="primary-text">Profile</text>
        </div>
      </div>
            <div style={w100} className="span-dex">
                <div className="card-span-det side-bar d-justify" style={spanHead}>
                    <div style={w90}>
                    <Break/>
                    <div className="cd-00">
                    <text>Dashboard</text>
                    </div>
                    <div className="cd-00">
                        <text>Appointments</text>
                    </div>
                    <div className="cd-00 cd-active">
                        <text>Patient Records</text>
                    </div>
                    <div className="cd-00">
                        <text>Prescriptions</text>
                    </div>
                    <div className="cd-00">
                        <text>Analytics</text>
                    </div>
                    </div>
                </div>
                <div className="card-span-det span-dex-main" style={spanHead}>
                    <Dashboard/>
                </div>
            </div>
        </div>
      )
    }

    export default PatientDashboard;
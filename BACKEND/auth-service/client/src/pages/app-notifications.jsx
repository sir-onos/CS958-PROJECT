import React from "react";
import menuIcon from './icons/menu.svg'
import userJohn from '../img/john-user.jpg'
import userAlex from '../img/alex.jpg'
import userYamah from '../img/yamhar-user.jpg'
import userPeterson from '../img/peterson-user.jpeg'
function appNotifications() {
    const pec = '%'
    const px = 'px'
    const vmin = 'vmin'
    const vmax = 'vmax'
    const em = 'em'
    const Break = 'br'
    const Card = 'div'
    const w50 = {
        width:50+[pec]
      }
      const w85 = {
        width:85+[pec]
      }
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
  return (
    <Card className="notification-interface">
    <div className='main-head doctor-main-head d-center fixed' style={mainHead}>
    <div style={w95} className="d-align">
    <div style={spanHead} className="w-100 span-head">
  <text className='bold'>Notifications</text>
  </div>
    <div style={spanHead} className=" d-justify-end w-100">
    <div className="blue-bg d-center br-full" style={{width:2.5+[em],height:2.5+[em]}}><text className="bold">D</text></div>
    </div>
    </div>
</div>
<div className='main-head main-head-last notification-main-head fixed d-align' style={mainHead}>
    <div className="notification-action d-align">
        <span className="d-align">
        <text className="semi-bold col-blue">All</text>
        </span>
        <span className="d-align">
            <div className="action-label d-center">
            <text className="semi-bold" style={fsSmall}>3</text>
            </div>
        </span>
    </div>
    <div className="notification-action d-align">
    <span className="d-align">
        <text className="semi-bold primary-text">Unread</text>
        </span>
        <span className="d-align">
            <div className="action-label d-center">
            <text className="semi-bold" style={fsSmall}>5</text>
            </div>
        </span>
    </div>
    <div className="notification-action d-align">
    <span className="d-align">
        <text className="semi-bold primary-text">Urgent</text>
        </span>
    </div>
</div>
<Break/><Break/><Break/><Break/><Break/><Break/>
<div className="d-center" style={w100}>
  <div style={w90}>
  <text className='bold' style={fsMed}>Notifications</text>
  </div>
</div>
<Card>
    <div className="card-notification d-center card-unread">
        <div style={w90} className="d-align">
            <span>
                <div className="user-label yellow-outline d-center">⚠️</div>
            </span>
            <span>
            <text>
                <text className="semi-bold col-yellow-orange">Urgent: Abnormal Test Results</text>
                <br /><text>Patient: John Smith - Blood Test Results Available</text>
                <br />
                <text className="primary-text" style={fsSmall}>Requires immediate review - Critical values detected</text>
            </text>
            </span>
        </div>
        <div className="right">
          <text className="primary-text" style={fsSmall}>2 min ago</text>
          <br /><br />
        </div>
    </div>
    <div className="card-notification d-center card-unread">
        <div style={w90} className="d-align">
            <span>
                <div className="user-label blue-outline d-center">📅</div>
            </span>
            <span>
            <text>
                <text className="semi-bold col-blue">Upcoming Video Consultation</text>
                <br /><text>Patient: Sarah Johnson - Follow-up Appointment</text>
                <br />
                <text className="primary-text" style={fsSmall}>Starting in 30 minutes - Click to join video call</text>
            </text>
            </span>
        </div>
        <div className="right">
          <text className="primary-text" style={fsSmall}>15 min ago</text>
          <br /><br />
          <div className="btn-primary d-center br-full blue-bg">
                 <text style={fsNormal}>Join now</text>
              </div>
        </div>
    </div>
    <div className="card-notification d-center card-unread">
        <div style={w90} className="d-align">
            <span>
                <div className="user-label green-outline d-center">👥</div>
            </span>
            <span>
            <text>
                <text className="semi-bold col-green">
                Group Consultation Scheduled</text>
                <br /><text>Diabetes Management Group - 8 Participants</text>
                <br />
                <text className="primary-text" style={fsSmall}>Tomorrow at 2:00 PM - Session materials ready for review</text>
            </text>
            </span>
        </div>
        <div className="right">
          <text className="primary-text" style={fsSmall}>1 hour ago</text>
          <br /><br />
        </div>
    </div>
    <div className="card-notification d-center card-unread">
        <div style={w90} className="d-align">
            <span>
                <div className="user-label yellow-outline d-center">💊</div>
            </span>
            <span>
            <text>
                <text className="semi-bold">Prescription Fulfilled</text>
                <br /><text>Patient: Mike Wilson - Medication Picked Up</text>
                <br />
                <text className="primary-text" style={fsSmall}>Prescription filled at HealthPlus Pharmacy</text>
            </text>
            </span>
        </div>
        <div className="right">
          <text className="primary-text" style={fsSmall}>2 hours ago</text>
          <br /><br />
        </div>
    </div>
</Card>
</Card>
  );
}

export default appNotifications;
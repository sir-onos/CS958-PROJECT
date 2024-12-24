import React from "react";
import menuIcon from './icons/menu.svg'
import arrowIcon from './icons/arrow.svg'
import November_25_30 from "./subpages/calendar/november_25-30";
import November_20_25 from "./subpages/calendar/november20-25";
function CalendarInterface() {
    const pec = '%'
    const px = 'px'
    const vmin = 'vmin'
    const vmax = 'vmax'
    const em = 'em'
    const Break = 'br'
    const Card = 'div'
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
      function previousCalendar() {
        document.querySelector('.calendar-days').innerHTML = document.querySelector('.nov-20-25').innerHTML
      }
      function nextCalendar() {
        document.querySelector('.calendar-days').innerHTML = document.querySelector('.nov-25-30').innerHTML
      }
  return (
    <Card className="consultation-interface">
    <div className='main-head doctor-main-head d-center' style={mainHead}>
    <Card style={w95} className="d-align">
    <div style={spanHead} className="w-50 span-head">
  <text className='bold'>TeleMed Professional Portal - Calendar</text>
  </div>
    <div style={spanHead} className=" d-justify-end w-50 non-visible">
    <button className='btn-primary d-center green-bg bdr-full' style={{marginRight:1+[em]}}>
        <text>Online</text>
    </button>
    <button className='btn-primary blue-bg d-center bdr-full non-visible'>
        <text>Profile</text>
    </button>
    </div>
    <div style={cardLinks} className="d-center span-menu" onMouseEnter={showMenu} onPointerEnter={showMenu}>
  <img src={menuIcon} alt="" />
  </div>
</Card>
</div>
<Card className='card-menu'onMouseLeave={hideMenu} onPointerLeave={hideMenu}>
<div className='menu-item'>
<text className="primary-text">Online</text>
</div>
<div className='menu-item'>
<text className="primary-text">Profile</text>
</div>
</Card>
    <div className="calendar-head d-center">
        <div style={w95} className="d-align card-header">
            <div className="head">
            <div className="tab-extra d-center blue-bg mrglft-0">
                 <text style={fsNormal}>Today</text>
              </div>
              <div className="calendar-control">
                <div className="card-control d-center">
                    <img src={arrowIcon} alt="fa-arrow" />
                </div>
                <div className="card-control d-center">
                <img src={arrowIcon} alt="fa-arrow" className="arrow-right" />
                </div>
                <div className="card-control bg-none">
                    <text style={fsNormal} className="semi-bold">November 2024</text>
                </div>
              </div>
            </div>
            <div className="head">
                <div className="toggle-pager d-align" style={{padding:5+[px]}}>
                <div className="tg-00 toggle-pager-active" style={toggleItems}>
                    <text style={fsNormal}>Week</text>
                </div>
                <div className="tg-00" style={toggleItems}>
                <text style={fsNormal}>Month</text>
                </div>
                <div className="tg-00" style={toggleItems}>
                <text style={fsNormal}>Day</text>
                </div>
                </div>
            </div>
        </div>
    </div>
    <div style={w100}>
    <div className="calendar">
        <div style={w100} className="d-center">
            <div style={{width:90+[pec]}}>
                <Break/>
                <div className="w-auto box-shadow-default d-center">
                <div style={w90}>
                <text className="bold" style={fsNormal}>November 2024</text>
                <Break/>
                <text style={fsSmall} className="primary-text">Su Mo Tu We Th Fr Sa</text>
                <Break/>
                </div>
                </div>
                <Break/>
                <div className="w-auto box-shadow-default d-center">
                <div style={w90}>
                <text className="bold" style={fsNormal}>Appointment Types</text>
                <Break/>
                <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator'></div>
              </div>
              <div style={cardList} className='card-list d-align'>
                <text className="primary-text">Virtual Consultations</text>
              </div>
           </div>
           <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator green-bg'></div>
              </div>
              <div style={cardList} className='card-list d-align'>
                <text className="primary-text">In-Person Visit</text>
              </div>
           </div>
           <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator yellow-bg'></div>
              </div>
              <div style={cardList} className='card-list d-align'>
                <text className="primary-text">Home Visit</text>
              </div>
           </div>
           <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator red-bg'></div>
              </div>
              <div style={cardList} className='card-list d-align'>
                <text className="primary-text">Emergency</text>
              </div>
           </div>
                </div>
                </div>
            </div>
        </div>
    </div>
    <div className="calendar">
        <div className="cal-split">
            <div className="c-date">
            <text style={fsSmall} className="primary-text semi-bold">8:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">9:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">10:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">11:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">12:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">1:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">2:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">3:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">4:00</text>
            </div>
            <div className="c-date">
                <text style={fsSmall} className="primary-text semi-bold">5:00</text>
            </div>
        </div>
        <div className="cal-split">
            <div className="calendar-days">
            <div className="nov-25-30">
            <November_25_30/>
            </div>
            <div className="nov-20-25" hidden>
            <November_20_25/>
            </div>
            </div>
        </div>
    </div>
    </div>
</Card>
  );
}

export default CalendarInterface;
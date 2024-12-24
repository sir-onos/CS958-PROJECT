import React from "react";
import menuIcon from './icons/menu.svg'
function consultationInterface() {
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
  return (
    <div className="consultation-interface">
    <div className='main-head doctor-main-head d-center' style={mainHead}>
    <div style={w95} className="d-align">
    <div style={spanHead} className="w-50 span-head">
  <text className='bold'>Active Consultation - John Doe</text>
  </div>
    <div style={spanHead} className=" d-justify-end w-50 non-visible">
    <button className='btn-primary d-center red-bg bdr-full' style={{marginRight:1+[em]}}>
        <text>Timer: 15:30</text>
    </button>
    <button className='btn-primary green-bg d-center bdr-full non-visible'>
        <text>End Consultation</text>
    </button>
    </div>
    <div style={cardLinks} className="d-center span-menu" onMouseEnter={showMenu}onPointerEnter={showMenu}>
  <img src={menuIcon} alt="" />
  </div>
    </div>
</div>
<div className='card-menu'onMouseLeave={hideMenu}onPointerLeave={hideMenu}>
<div className='menu-item'>
<text className="primary-text">Timer: 15:30</text>
</div>
<div className='menu-item'>
<text className="primary-text">End Consultation</text>
</div>
</div>

<div className="d-center">
<div style={w100} className="patent">
<div style={w100} className="d-center">
<div style={w95}>
        <div className="pcl white-bg lab-view" style={spanHead}>
            <div className="d-center" style={w100}>
                <div className="video-consultation-area d-center">
                <text className="primary-text" style={fsNormal}>
                Video Consultation Area
                </text>
                </div>
            </div>
            <Break/>
        <div style={w100} className="d-center">
            <div style={w95}>
            <div style={padText} className="d-center pad-text">
            <div style={w95}>
            <div className="tab-extra d-center blue-bg">
                 <text style={fsNormal}>Camera</text>
              </div>
              <div className="tab-extra d-center blue-bg">
                <text style={fsNormal}>Michrophone</text>
              </div>
              <div className="tab-extra d-center blue-bg">
                <text style={fsNormal}>Share Screen</text>
              </div>
            </div>
            </div>
            </div>
        </div>
        <Break/>
        <div className="d-center">
        <div className="patient-rec-details ps-det" style={w90}>
        <Break/>
             <text className="bold">Historical Trend - Glucose</text>
                <div className="custom-dex-inner" style={{marginTop:10+[px]}}>
                <Break/><Break/>
                <Break/><Break/>
                </div>
                <Break/>
              </div>
        </div>
        </div>
        <div className="pcl d-center white-bg" style={spanHead}>
        <div style={w90}>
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
              <div className="tab-extra d-center blue-bg">
                 <text style={fsNormal}>Prescribe</text>
              </div>
              <div className="tab-extra d-center green-bg">
                <text style={fsNormal}>Order Test</text>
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
</div>
  );
}

export default consultationInterface;
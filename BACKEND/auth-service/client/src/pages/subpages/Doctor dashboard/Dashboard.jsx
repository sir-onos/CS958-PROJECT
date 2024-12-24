import React from "react";

function Dashboard() {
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
    const mainHead = {
        width:100+[pec],
        paddingTop:1+[em],
        paddingBottom:1+[em],
        background:'#f8f9fa'
    }
    const spanHead = {
        float:'left',
        width:50+[pec]
    }
    const padText = {
        width: 100+[pec],
        paddingTop:7+[px],
        paddingBottom:7+[px],
        borderRadius:5+[px]
    }
    function hideSideBar() {
      document.querySelector('.side-bar').setAttribute('style','transform:translateX(-150%) !important')
    }
  return (
    <div className="dashboard d-center">
        <div style={w95}>
            <div style={{paddingTop:1+[em]}}>
                <div className="patient-details ps-det d-center white-bg box-shadow-default" style={w100}>
                    <div style={{paddingLeft:1.1+[em],paddingRight:1.1+[em], width:100+[pec]}}>
                    <div style={w100}>
                        <div className="det-00">
                            <text className="semi-bold" style={fsReg}>Current Patient</text>
                            <Break/><Break/>
                            <text className="primary-text" style={fsNormal}>John Doe - Consultation #12345 <Break/>
                            Reason: Follow-up for hypertension</text>
                            <Break/><Break/>
                        </div>
                        <div className="det-00 d-center">
                        <button className='btn-primary dark-purple-bg d-center'>
                            <text className="semi-bold">Start Session</text>
                        </button>
                        </div>
                    </div>
                    </div>
                </div>
                <div style={w100}>
                <div className="scl d-center white-bg box-shadow-default" style={spanHead}>
                    <div style={w90}>
                    <text className="semi-bold" style={fsReg}>Waiting Room (4)</text>
                    <Break/><Break/>
                    <div style={padText} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        Sarah Smith - 10:30 AM - New Patient
                        </text>
                        </div>
                    </div>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    </div>
                </div>
                <div className="scl d-center white-bg box-shadow-default" style={spanHead}>
                <div style={w90}>
                    <text className="semi-bold" style={fsReg}>Today's Schedule</text>
                    <Break/><Break/>
                    <div style={padText} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        14:00 - Regular Checkup
                        </text>
                        </div>
                    </div>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    </div>
                </div>
                </div>
            </div>
            <div className="patient-details quick-actions mgtp-1 d-center white-bg box-shadow-default" style={w100}>
                    <div style={w95}>
                        <div className="det-00" style={w100}>
                            <text className="semi-bold" style={fsReg}>Quick Actions</text>
                            <Break/>
                            <button className='btn-primary blue-bg d-center left'>
                                <text>Write Prescription</text>
                            </button>
                            <button className='btn-primary green-bg d-center left'>
                                <text>Issue Referral</text>
                            </button>
                            <button className='btn-primary yellow-bg d-center left'>
                                <text>Order Tests</text>
                            </button>
                        </div>
                    </div>
                </div>
                <Break/>
            <Break/>
        </div>
    </div>
  )}

  export default Dashboard
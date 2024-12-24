import React from "react";
import menuIcon from './icons/menu.svg'
function PrescribtionPage() {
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
        float:'left',
        width:100+[pec]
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
    <div className="prescription-interface">
            <div className='main-head doctor-main-head d-center' style={mainHead}>
            <div style={w95} className="d-align">
            <div style={spanHead} className="w-100 span-head d-align">
           <text className='bold'>TeleMed Professional Portal - Prescriptions</text>
           </div>
            </div>
        </div>

      <div className="d-center">
      <div style={w100} className="patent">
            <div style={{paddingTop:0+[em]}}>
            <div className="patient-rec-details ps-det d-align white-bg bdr-0" style={w100}>
        <div className="tab-extra d-center blue-bg">
            <text style={fsNormal}>Write New Prescription</text>
        </div>
        <div className="tab-extra d-center green-bg">
        <text style={fsNormal}>Templates</text>
        </div>
    </div>
</div>
<div style={w100} className="d-center">
<div style={w95}>
                <div className="scl d-center white-bg box-shadow-default" style={spanHead}>
                    <div style={w90}>
                    <text className="semi-bold" style={fsReg}>Active Prescriptions</text>
                    <Break/><Break/>
                    <div style={padText} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">Metformin 500mg</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        Patient: Sarah Smith <Break/>
                        Issued: 2024-03-18 | Duration: 30 days<Break/>
                        Instructions: Take with meals
                        </text>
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
                    <text className="semi-bold" style={fsReg}>Prescription History</text>
                    <Break/><Break/>
                    <div style={padText} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">Metformin 500mg</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        Completed | March 1-14, 2024 <Break/>
                        Patient: Mike Johnson
                        </text>
                        </text>
                        </div>
                    </div>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/>
                    </div>
                </div>
                </div>
</div>
</div>
      </div>
    </div>
  );
}

export default PrescribtionPage;

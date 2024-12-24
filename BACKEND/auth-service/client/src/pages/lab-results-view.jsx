import React from "react";
import menuIcon from './icons/menu.svg'
function labResults() {
  const Card = 'div'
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
    <Card className="pharmacy-interface">
    <div className='main-head doctor-main-head d-center' style={mainHead}>
    <div style={w95} className="d-align">
    <div style={spanHead} className="w-50 span-head">
  <text className='bold'>Flash Health - Laboratory Results</text>
  </div>
    <div style={spanHead} className=" d-justify-end w-50 non-visible">
    <button className='btn-primary d-center green-bg bdr-full' style={{marginRight:1+[em]}}>
        <text>Order New Test</text>
    </button>
    <button className='btn-primary d-center bdr-full non-visible'>
        <text>Download</text>
    </button>
    </div>
    <div style={cardLinks} className="d-center span-menu" onMouseEnter={showMenu}onPointerEnter={showMenu}>
  <img src={menuIcon} alt="" />
  </div>
    </div>
</div>
<div className='card-menu'onMouseLeave={hideMenu}onPointerLeave={hideMenu}>
<div className='menu-item'>
<text className="primary-text">Order New Test</text>
</div>
<div className='menu-item'>
<text className="primary-text">Download</text>
</div>
</div>

<div className="d-center">
<div style={w100} className="patent">
    <div style={{paddingTop:1+[em]}}>
      <div className="d-center" style={w100}>
      <div className="patient-rec-details ps-det d-align white-bg box-shadow-default" style={w95}>
      <div className="search-bar d-align" style={searchBar}>
                <div className="card-search d-center" style={cardSearch}>
                🔍
                </div>
            <div className="card-search d-align" style={cardSearch}>
                <input type="text" placeholder={' Search by patient name or test ID'} />
            </div>
        </div>
        <div className="tab-extra d-center">
        <select name="cars" id="cars">
    <option value="volvo">Data Range</option>
    <option value="saab">select</option>
    <option value="opel">select</option>
    <option value="audi">select</option>
  </select>
        </div>
        <div className="tab-extra d-center">
                <select name="cars" id="cars">
    <option value="volvo">Test Type</option>
    <option value="saab">select</option>
    <option value="opel">select</option>
    <option value="audi">select</option>
  </select>
        </div>
        <div className="tab-extra d-center">
                <select name="cars" id="cars">
    <option value="volvo">Status</option>
    <option value="saab">select</option>
    <option value="opel">select</option>
    <option value="audi">select</option>
  </select>
        </div>
</div>
      </div>
</div>
<div style={w100} className="d-center">
<div style={w95}>
<div className="pcl d-center white-bg lab-view" style={spanHead}>
            <div style={w90}>
            <text className="bold" style={fsNormal}>Recent Results</text>
            <Break/>
            <Break/>
            <div className="custom-dex d-align">
                <div className="card-custom-dex">
                  <div style={listIndicator} className='li-indicator red-bg'></div>
                </div>
                <div className="card-custom-dex">
                <text className="primary-text" style={fsNormal}>
                <text className="bold">Blood Chemistry</text> <Break/>
                <text className="primary-text" style={fsSmall}>
                Patient: John Doe 
                March 21, 2024 <Break/>
                <text className="col-red">2 Abnormal Results</text>
                </text>
                </text>
                </div>
            </div><Break/>
            <div className="custom-dex d-align">
                <div className="card-custom-dex">
                  <div style={listIndicator} className='li-indicator green-bg'></div>
                </div>
                <div className="card-custom-dex">
                <text className="primary-text" style={fsNormal}>
                <text className="bold">Complete Blood Count</text> <Break/>
                <text className="primary-text" style={fsSmall}>
                Patient: Sarah Smith March 20, 2024<Break/>
                <text className="col-green">All Normal</text>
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
        <div className="pcl d-center white-bg" style={spanHead}>
        <div style={w95}>
            <div style={padText} className="d-center pad-text">
                <div style={w95}>
                <text className="primary-text" style={fsNormal}>
                <text className="bold">Patient Information</text> <Break/>
                <div style={{marginTop:5+[px]}}>
                <text className="primary-text" style={fsSmall}>
                Name: John Doe | ID: #12345 | DOB: 15/03/1980 | Gender: Male<Break/>
                Ordering Doctor: Dr. Smith | Collection Date: March 21, 2024 | Time: 09:30 AM
                </text>
                </div>
                </text>
                </div>
            </div>
            <Break/>
        <div className="d-center" style={w100}>
            <div style={w95}>
              <div className="table d-align" style={w100}>
                <div className="th">
                  <div className="tr">
                    <text className="bold" style={fsSmall}>Test Name</text>
                  </div>
                  <div className="tr">
                    <text className="primary-text" style={fsSmall}>Glucose</text>
                    </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>Cholesterol</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>HDL</text>
                  </div>
                </div>
                <div className="th">
                  <div className="tr">
                    <text className="bold" style={fsSmall}>Result</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>126 mg/dL</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>210 mg/dL</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>45 mg/dL</text>
                  </div>
                </div>
                <div className="th">
                  <div className="tr">
                    <text className="bold" style={fsSmall}>Reference Range</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>70-110 mg/dL</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>150-200 mg/dL</text>
                  </div>
                  <div className="tr">
                  <text className="primary-text" style={fsSmall}>40-60 mg/dL</text>
                  </div>
                </div>
                <div className="th">
                  <div className="tr">
                    <text className="bold" style={fsSmall}>Status</text>
                  </div>
                  <div className="tr">
                    <button className="tr-btn red-outline">
                    <text className="bold" style={fsSmall}>High</text>
                    </button>
                  </div>
                  <div className="tr">
                  <button className="tr-btn yellow-outline">
                    <text className="bold" style={fsSmall}>Border</text>
                    </button>
                  </div>
                  <div className="tr">
                  <button className="tr-btn green-outline">
                    <text className="bold" style={fsSmall}>Normal</text>
                    </button>
                  </div>
                </div>
              </div>
            <Break/>
            <div className="patient-rec-details ps-det d-align" style={w100}>
              <div className="tab-extra d-center blue-bg">
                 <text style={fsNormal}>Add Note</text>
              </div>
              <div className="tab-extra d-center green-bg">
                <text style={fsNormal}>Share</text>
              </div>
              <div className="tab-extra d-center yellow-bg">
                <text style={fsNormal}>Print</text>
              </div>
              </div>
                <Break/>
                <text className="bold">Historical Trend - Glucose</text>
                <div className="custom-dex-inner" style={{marginTop:10+[px]}}>
                <Break/><Break/>
                <Break/><Break/>
                </div>
            </div>
        </div>
            <Break/>
            </div>
        </div>
</div>
</div>
</div>
</div>
</Card>
  );
}

export default labResults;
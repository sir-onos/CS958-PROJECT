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
    function hideSideBar() {
      document.querySelector('.side-bar').setAttribute('style','transform:translateX(-150%) !important')
    }
  return (
    <div className="dashboard d-center">
        <div style={w95} className="patent">
            <div style={{paddingTop:1+[em]}}>
            <div className="patient-rec-details ps-det d-align white-bg box-shadow-default" style={w100}>
            <div className="search-bar d-align" style={searchBar}>
                <div className="card-search d-center" style={cardSearch}>
                🔍
                </div>
            <div className="card-search d-align" style={cardSearch}>
                <input type="text" placeholder={'Search patients by name, ID, or phone...'} />
            </div>
        </div>
        <div className="tab-extra d-center">
        <select name="cars" id="cars">
    <option value="volvo">Status</option>
    <option value="saab">select</option>
    <option value="opel">select</option>
    <option value="audi">select</option>
  </select>
        </div>
        <div className="tab-extra d-center">
        <select name="cars" id="cars">
    <option value="volvo">Data Range</option>
    <option value="saab">select</option>
    <option value="opel">select</option>
    <option value="audi">select</option>
  </select>
        </div>
    </div>
</div>
    <div style={w100}>
    <div className="pcl d-center white-bg box-shadow-default" style={spanHead}>
                    <div style={w90}>
                    <text className="semi-bold" style={fsReg}>Patient list</text>
                    <Break/><Break/>
                    <div style={padText} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">John Doe</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        ID: #12345<Break/>
                        Last Visit: 2024-03-15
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
                <div className="pcl d-center white-bg box-shadow-default" style={spanHead}>
                <div style={w95}>
                    <div style={padText} className="d-center pad-text">
                        <div style={w90}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">Patient Information</text> <Break/>
                        <div style={{marginTop:5+[px]}}>
                        <text className="primary-text" style={fsSmall}>
                        Age: 45 | Gender: Male | Blood Group: O+<Break/>
                        Contact: +1234567890 | Email: john@example.com
                        </text>
                        </div>
                        </text>
                        </div>
                    </div>
                    <Break/>
                    <div className="d-align">
                    <div className="toggle-pager" style={{padding:7+[px]}}>
                        <div className="tg-00 toggle-pager-active" style={toggleItems}>
                            <text style={fsNormal}>Overview</text>
                        </div>
                        <div className="tg-00" style={toggleItems}>
                        <text style={fsNormal}>History</text>
                        </div>
                        <div className="tg-00" style={toggleItems}>
                        <text style={fsNormal}>Tests</text>
                        </div>
                        <div className="tg-00" style={toggleItems}>
                        <text style={fsNormal}>Documents</text>
                        </div>
                    </div>
                    </div>
                    <Break/>
                            <div className="d-center" style={w100}>
                            <div style={w95}>
           <div className='service-list d-align'>
              <div style={cardList} className='card-list d-align'>
                <div style={listIndicator} className='li-indicator'></div>
              </div>
              <div style={padText_2} className="d-center pad-text">
                        <div style={w95}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">General Consultation</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        Dr. Smith - Prescribed medication for hypertension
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
                        <div style={w95}>
                        <text className="primary-text" style={fsNormal}>
                        <text className="bold">Blood Test Results</text> <Break/>
                        <text className="primary-text" style={fsSmall}>
                        Normal results - Cholesterol slightly elevated
                        </text>
                        </text>
                        </div>
                </div>
           </div>
            </div>
        </div>
                    <Break/><Break/>
                    <Break/><Break/>
                    <Break/><Break/>
                    </div>
                </div>
    </div>
</div>
</div>
  )}

  export default Dashboard
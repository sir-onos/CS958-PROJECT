import React from "react";
function November_20_25() {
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
      const fsNormal_2 = {
        fontSize:.85+[em]
      }
      const fsLarge = {
        fontSize:2+[em]
      }
      const fsSmall = {
        fontSize:.85+[em]
      }
      const fsSmall_2 = {
        fontSize:.75+[em]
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
    const App={
        width:100+[pec],overflowX:'scroll'
    }
  return (
    <div className="nov20-25" style={App}>
        <div className="cd-d0 d-center">
        <div className="c-days">
            <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Wed 20</text>
            </div>
            <div className="event blue-outline d-center clock-230">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">John Doe</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Virtual consult</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Thur 21</text>
            </div>
            <div className="event green-outline d-center clock-10">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">Sarah Smith</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Regular checkup</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Fri 22</text>
            </div>
            <div className="event yellow-outline d-center">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">Mike johnson</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Home Visit 123 Medical Ave</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Sat 23</text>
            </div>
            <div className="event red-outline d-center clock-4">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">Emergency Slot</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Available</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Sun 24</text>
            </div>
      </div>
      <div className="c-days">
      <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Mon 25</text>
            </div>
      </div>
        </div>
    </div>
  );
}

export default November_20_25;

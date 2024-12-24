import React from "react";
function November_25_30() {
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
    const App={
        width:100+[pec],overflowX:'scroll'
    }
  return (
    <Card className="App" style={App}>
        <div className="cd-d0 d-center">
        <div className="c-days">
            <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Mon 25</text>
            </div>
            <div className="event blue-outline d-center clock-930">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">John Doe</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Virtual consult</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Tue 26</text>
            </div>
            <div className="event green-outline d-center clock-12">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">Sarah Smith</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Regular checkup</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Wed 27</text>
            </div>
            <div className="event yellow-outline d-center clock-2">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">Mike johnson</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Home Visit 123 Medical Ave</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Thur 28</text>
            </div>
            <div className="event red-outline d-center">
                <div style={w90}>
                <text style={fsNormal_2} className="semi-bold">Emergency Slot</text>
                <br />
                <text style={fsSmall_2} className="primary-text">Available</text>
                </div>
            </div>
      </div>
      <div className="c-days">
         <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Fri 29</text>
            </div>
      </div>
      <div className="c-days">
      <div className="card-days">
            <text style={fsSmall} className="semi-bold primary-text">Sat 30</text>
            </div>
      </div>
        </div>
    </Card>
  );
}

export default November_25_30;

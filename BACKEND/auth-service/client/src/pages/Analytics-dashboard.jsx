import React from 'react';

function Analytics() {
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
    const mainHead = {
        width:100+[pec],
        paddingTop:1.1+[em],
        paddingBottom:1.1+[em],
        textIndent:2+[em],
        background:'#f8f9fa'
    }
    const patientStats = {
        paddingTop:1+[em],
        paddingBottom:1+[em]
    }
    const cardStats = {
        float:'left',
        width:15+[pec],
        marginLeft:5.47+[pec],
        paddingTop:10+[px],
        paddingBottom:2+[em],
        paddingLeft:1.5+[pec],
        paddingRight:1.5+[pec],
        borderRadius:7+[px],
    }
    const dexStart = {
        paddingBottom:1+[em]
    }
    const cardDexStart = {
        float:'left',
        paddingTop:10+[px],
        paddingBottom:2+[em],
        paddingLeft:1.5+[pec],
        paddingRight:1.5+[pec],
        borderRadius:7+[px]
    }
  return (
    <div className="Analytics">
        <div className='main-head' style={mainHead}>
            <text className='bold'>TeleMed Professional Portal - Analytics</text>
        </div>
        <div style={patientStats} className='d-center'>
            <div style={w95}>
                <div style={cardStats} className="card-stats white-bg box-shadow-default">
                    <text className='primary-text' style={fsSmall}>Total Patients</text>
                    <Break/>
                    <text className='bold lnh-2_5'>1,234</text>
                </div>
                <div style={cardStats} className="card-stats white-bg box-shadow-default">
                <text className='primary-text' style={fsSmall}>Consultations This Month</text>
                    <Break/>
                    <text className='bold lnh-2_5'>156</text>
                </div>
                <div style={cardStats} className="card-stats white-bg box-shadow-default">
                <text className='primary-text' style={fsSmall}>Average Rating</text>
                    <Break/>
                    <text className='bold lnh-2_5'>4.8/5.0</text>
                </div>
                <div style={cardStats} className="card-stats white-bg box-shadow-default">
                <text className='primary-text' style={fsSmall}>Response Time</text>
                    <Break/>
                    <text className='bold lnh-2_5'>15 mins</text>
                </div>
            </div>
        </div>
        <div style={dexStart} className="dex-stats d-center">
            <div style={w95}>
                <div style={cardDexStart} className="card-dex-stats white-bg box-shadow-default">
                <text className='bold lnh-2_5'>Consultation Trends</text>
                <Break/>
                </div>
                <div style={cardDexStart} className="card-dex-stats white-bg box-shadow-default">
                <text className='bold lnh-2_5'>Patient Demographics</text>
                <Break/>
                </div>
                <div style={cardDexStart} className="card-dex-stats white-bg box-shadow-default">
                <text className='bold lnh-2_5'>Top Diagnoses</text>
                <Break/>
                </div>
                <div style={cardDexStart} className="card-dex-stats white-bg box-shadow-default">
                <text className='bold lnh-2_5'>Prescription Analytics</text>
                <Break/>
                </div>
            </div>
        </div>
    </div>
  );
}

export default Analytics;

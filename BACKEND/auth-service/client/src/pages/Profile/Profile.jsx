import React from 'react'
import { useContext } from 'react'
import { UserContext } from '../../../context/userContext'
import { Link } from "react-router-dom"
import menuIcon from '../../assets/icons/menu.svg'
import { MainHead, FsReg, Input } from "../../Styles"


export const Profile = () => {
    const pec = '%'
    const px = 'px'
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
  
  const fsMed = {
    fontSize:1.5+[em]
  }
  
  const cardLinks = {
    float:'left',
    paddingLeft:1.5+[em],
    paddingRight:1.5+[em],
    cursor:'pointer'
  }
  
  function showMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:1;visibility:visible;transform:translateY(0)')
    document.querySelector('.menu-item').addEventListener('click', hideMenu)
  }
  function hideMenu() {
    document.querySelector('.card-menu').setAttribute('style','opacity:0;visibility:hidden;transform:translateY(5px)')
  }

    const {user} = useContext(UserContext)
  return (
    <div>
        <MainHead className='main-head'>
        <div style={w90} className='d-align'>
          <div className='card-head d-align'>
            <text className='heavy col-blue absolute' style={fsMed}>Flash Health🩺</text>
          </div>
          <div className='card-head d-justify-end'>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'/Dashboard'}><text>Home</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'#'}>
              <text>
              {!!user && (<>{user.name} </>)}
              </text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden pdr-0'>
            <Link to={'/'}>
              <button className='btn-primary d-center'>
                <text>Logout</text>
              </button>
              </Link>
            </div>
            <div style={cardLinks} className='menu d-align pdr-0'>
              <div className='menu-bar d-center' onMouseEnter={showMenu}onPointerEnter={showMenu}>
                <img src={menuIcon} alt={'fa-menu'} />
              </div>
            </div>
          </div>
        </div>
      </MainHead>
      <div className='card-menu' onMouseLeave={hideMenu}onPointerLeave={hideMenu}>
        <Link to={'/Dashboard'}>
        <div className='menu-item'>
        <text className='primary-text'>Home</text>
        </div>
        </Link>
        <Link to={'/profile'}>
        <div className='menu-item'>
        <text className='primary-text'>Profile</text>
        </div>
        </Link>
        <Link to={'/'}>
        <div className='menu-item'>
        <text className='primary-text'>Logout</text>
        </div>
        </Link>
      </div>
      <br />
      <div className="patient-details quick-actions mg-auto white-bg box-shadow-default" style={w95}>
                    <div style={w95} className='d-center mg-auto'>
                        <div className="det-00" style={w100}>
                        <div style={{paddingLeft:10+[px],paddingRight:10+[px]}}>
                            {/* <Link to={'/dashboard'} className="col-blue" size={1}>Dashboard </Link> */}
                        <FsReg className="semi-bold" size={1.5}>Account Settings</FsReg>
                        <br />
                        </div>
                        </div>
                        <div className="right">
                        <div style={{paddingRight:10+[px]}}>
                        <div className='menu-item'>
                          <Link to={'/login'}>
                          <text className='col-blue semi-bold'>Logout</text>
                          </Link>
                          </div>
                          </div>
                        </div>
                    </div>
                    <hr />
                    <div style={w95} className='d-center mg-auto'>
                    <div className="det-00" style={w100}>
                    <div style={{paddingLeft:10+[px],paddingRight:10+[px]}}>
                    <FsReg className="semi-bold" size={1.1}>User Information</FsReg>
                    <Break/>
                    <FsReg className="primary-text lnh-50" size={.95}>
                        Here you can see private information about yourself. <Break/>
                        Only your admin can edit and delete the information below.
                    </FsReg>
                    <Break/>
                    <Input type='text' size={19.5} value={user.name} className='input-info' />
                    <Input type='text' size={19.5} value={user.email} className='input-info' />
                    </div>
                    </div>
                    </div>
                </div>
    </div>
  )
}

export default Profile
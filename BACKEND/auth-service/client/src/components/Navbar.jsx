import { Link } from "react-router-dom"
import menuIcon from '../assets/icons/menu.svg'
import { MainHead } from "../Styles"

export const Navbar = () => {
  const pec = '%'
  const px = 'px'
  const em = 'em'
  const Break = 'br'

const w90 = {
  width:90+[pec]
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

  return (

      <MainHead className='main-head'>
        <div style={w90} className='d-align'>
          <div className='card-head d-align'>
            <text className='heavy col-blue absolute' style={fsMed}>Flash Health🩺</text>
          </div>
          <div className='card-head d-justify-end'>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'/'}><text>Home</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden'>
            <Link to={'/register'}><text>Signup</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden'>
              <Link to={'/login'}><text>Login</text></Link>
            </div>
            <div style={cardLinks} className='d-align hidden pdr-0'>
            <Link to={'/register'}>
              <button className='btn-primary d-center'>
                <text>Register</text>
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
  )
}

export default Navbar
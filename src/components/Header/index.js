import {Component} from 'react'
import {Link, withRouter} from 'react-router-dom'
import Cookies from 'js-cookie'
import {GiHamburgerMenu} from 'react-icons/gi'
import {AiFillCloseCircle} from 'react-icons/ai'

import websiteLogo from '../../assets/tasty-kitchens-logo.svg'
import './index.css'

class Header extends Component {
  state = {
    showMobileMenu: false,
  }

  onToggleMobileMenu = () => {
    this.setState(prevState => ({
      showMobileMenu: !prevState.showMobileMenu,
    }))
  }

  onClickLogout = () => {
    const {history} = this.props
    Cookies.remove('jwt_token')
    history.replace('/login')
  }

  renderNavLinks = () => {
    const {location} = this.props
    const {pathname} = location

    return (
      <ul className="header-nav-list">
        <li>
          <Link
            to="/"
            className={`header-nav-link ${
              pathname === '/' ? 'active-link' : ''
            }`}
          >
            Home
          </Link>
        </li>
        <li>
          <Link
            to="/cart"
            className={`header-nav-link ${
              pathname === '/cart' ? 'active-link' : ''
            }`}
          >
            Cart
          </Link>
        </li>
        <li>
          <button
            type="button"
            className="header-logout-btn"
            onClick={this.onClickLogout}
          >
            Logout
          </button>
        </li>
      </ul>
    )
  }

  render() {
    const {showMobileMenu} = this.state

    return (
      <nav className="header-nav">
        <div className="header-content">
          <Link to="/" className="header-logo-link">
            <img
              src={websiteLogo}
              alt="website logo"
              className="header-logo-img"
            />
            <h1 className="header-brand-title">Tasty Kitchens</h1>
          </Link>

          <div className="header-desktop-links">{this.renderNavLinks()}</div>

          <button
            type="button"
            className="header-mobile-menu-btn"
            onClick={this.onToggleMobileMenu}
            aria-label="menu"
          >
            <GiHamburgerMenu />
          </button>
        </div>

        {showMobileMenu && (
          <div className="header-mobile-drawer">
            {this.renderNavLinks()}
            <button
              type="button"
              className="header-mobile-close-btn"
              onClick={this.onToggleMobileMenu}
              aria-label="close menu"
            >
              <AiFillCloseCircle />
            </button>
          </div>
        )}
      </nav>
    )
  }
}

export default withRouter(Header)


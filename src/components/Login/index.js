import {Component} from 'react'
import {Redirect} from 'react-router-dom'
import Cookies from 'js-cookie'

import websiteLogo from '../../assets/tasty-kitchens-logo.svg'
import loginBanner from '../../assets/login-banner.svg'
import './index.css'

class Login extends Component {
  state = {
    username: '',
    password: '',
    showSubmitError: false,
    errorMsg: '',
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onSubmitSuccess = jwtToken => {
    const {history} = this.props
    Cookies.set('jwt_token', jwtToken, {expires: 30})
    history.replace('/')
  }

  onSubmitFailure = errorMsg => {
    this.setState({showSubmitError: true, errorMsg})
  }

  onSubmitForm = async event => {
    event.preventDefault()
    const {username, password} = this.state
    const userDetails = {username, password}
    const url = 'https://apis.ccbp.in/login'
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }

    try {
      const response = await fetch(url, options)
      const data = await response.json()
      if (response.ok) {
        this.onSubmitSuccess(data.jwt_token)
      } else {
        this.onSubmitFailure(data.error_msg)
      }
    } catch (error) {
      this.onSubmitFailure('Something went wrong. Please try again.')
    }
  }

  render() {
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken !== undefined) {
      return <Redirect to="/" />
    }

    const {username, password, showSubmitError, errorMsg} = this.state

    return (
      <div className="login-page-container">
        <div className="login-form-wrapper">
          <form className="login-form-card" onSubmit={this.onSubmitForm}>
            <div className="login-logo-section">
              <img
                src={websiteLogo}
                alt="website logo"
                className="login-logo-img"
              />
              <h1 className="login-brand-title">Tasty Kitchens</h1>
            </div>

            <h1 className="login-heading">Login</h1>

            <div className="login-input-group">
              <label htmlFor="username" className="login-label">
                USERNAME
              </label>
              <input
                id="username"
                type="text"
                className="login-input"
                value={username}
                onChange={this.onChangeUsername}
                placeholder="Username"
              />
            </div>

            <div className="login-input-group">
              <label htmlFor="password" className="login-label">
                PASSWORD
              </label>
              <input
                id="password"
                type="password"
                className="login-input"
                value={password}
                onChange={this.onChangePassword}
                placeholder="Password"
              />
            </div>

            {showSubmitError && <p className="login-error-msg">{errorMsg}</p>}

            <button type="submit" className="login-submit-btn">
              Login
            </button>
          </form>
        </div>

        <div className="login-banner-wrapper">
          <img
            src={loginBanner}
            alt="website login"
            className="login-banner-img"
          />
        </div>
      </div>
    )
  }
}

export default Login

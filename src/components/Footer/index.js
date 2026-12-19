import {
  FaPinterestSquare,
  FaInstagram,
  FaTwitter,
  FaFacebookSquare,
} from 'react-icons/fa'

import footerLogo from '../../assets/footer-logo.svg'
import './index.css'

const Footer = () => (
  <footer className="footer-container">
    <div className="footer-logo-row">
      <img
        src={footerLogo}
        alt="website-footer-logo"
        className="footer-logo-img"
      />
      <h1 className="footer-heading">Tasty Kitchens</h1>
    </div>
    <p className="footer-description">
      The only thing we are serious about is food.
      <br />
      Contact us on
    </p>
    <div className="footer-social-icons">
      <FaPinterestSquare
        testid="pintrest-social-icon"
        className="footer-social-icon"
      />
      <FaInstagram
        testid="instagram-social-icon"
        className="footer-social-icon"
      />
      <FaTwitter testid="twitter-social-icon" className="footer-social-icon" />
      <FaFacebookSquare
        testid="facebook-social-icon"
        className="footer-social-icon"
      />
    </div>
  </footer>
)

export default Footer

import React from 'react'
import './Footer.css'
import { assets } from '../../assets/frontend_assets/assets'

const Footer = () => {
  return (
    <div className = 'footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
            <img src={assets.logo} alt=""/>
            <p>TastyBites delivers fresh, hot, and delicious meals right to your door — fast, affordable, and always made with love. From local favorites to global flavors, we've got your cravings covered.</p>
            <div className="footer-social-icons">
                <img src ={assets.facebook_icon} alt=""/>
                <img src ={assets.twitter_icon} alt=""/>
                <img src ={assets.linkedin_icon} alt=""/>
            </div>
        </div>
        <div className="footer-content-center">
            <h2>COMPANY</h2>
            <ul>
                <li>Home</li>
                <li>About us</li>
                <li>Delivery</li>
                <li>Privacy policy</li>
            </ul>
        </div>
        <div className="footer-content-right">
            <h2>GET IN TOUCH</h2>
            <ul>
                <li>01711223344</li>
                <li>contact@tastybites.com</li>
            </ul>
        </div>
      </div>
      <hr />
      <p className='footer-copyright'>Copyright 2025 @ Tastybites.com - All right Reserved.</p>
    </div>
  )
}

export default Footer

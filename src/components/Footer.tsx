import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

interface FooterProps {
  onNavigate?: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3 className="footer-title">Delicious</h3>
            <p className="footer-text">
              Experience the finest dining with our authentic cuisine, made with love and the freshest ingredients.
            </p>
            <div className="social-links">
              <a href="https://facebook.com/nafijrahaman2023" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="https://instagram.com/nafijrahaman" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="https://twitter.com/nafijrahaman" target="_blank" rel="noopener noreferrer" className="social-link" aria-label="Twitter">
                <Twitter size={20} />
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><button onClick={() => onNavigate?.('home')} className="hover:text-orange-500 transition-colors">Home</button></li>
              <li><button onClick={() => onNavigate?.('menu')} className="hover:text-orange-500 transition-colors">Menu</button></li>
              <li><button onClick={() => onNavigate?.('reservation')} className="hover:text-orange-500 transition-colors">Reservation</button></li>
              <li><button onClick={() => onNavigate?.('contact')} className="hover:text-orange-500 transition-colors">Contact</button></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Opening Hours</h4>
            <ul className="footer-info">
              <li>Monday - Friday: 11:00 AM - 10:00 PM</li>
              <li>Saturday: 10:00 AM - 11:00 PM</li>
              <li>Sunday: 10:00 AM - 9:00 PM</li>
            </ul>
          </div>

          <div className="footer-section">
            <h4 className="footer-heading">Contact Info</h4>
            <ul className="footer-info">
              <li className="contact-item">
                <MapPin size={16} />
                <span>123 Restaurant Street, City</span>
              </li>
              <li className="contact-item">
                <Phone size={16} />
                <span>88019********</span>
              </li>
              <li className="contact-item">
                <Mail size={16} />
                <span>nafijthepro@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {currentYear} Delicious Restaurant. All rights reserved.</p>
          <p className="mt-2">Created by <a href="https://nafij.vercel.app" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:text-orange-600 font-semibold">Nafij Rahaman</a></p>
        </div>
      </div>
    </footer>
  );
}


import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';

function App() {
  const [gujarati, setGujarati] = useState(false);
  const [menu, setMenu] = useState(false);

  const t = (en, gu) => gujarati ? gu : en;

  const places = [
    {
      name: 'Great Rann of Kutch',
      gu: 'કચ્છનું સફેદ રણ',
      image: 'photo-1500530855697-b586d89ba3ee',
      desc: 'Experience the magical white desert.'
    },
    {
      name: 'Mandvi Beach',
      gu: 'માંડવી બીચ',
      image: 'photo-1507525428034-b723cf961d3e',
      desc: 'Enjoy beautiful beaches and sunsets.'
    },
    {
      name: 'Kala Dungar',
      gu: 'કાળો ડુંગર',
      image: 'photo-1464822759023-fed622ff2c3b',
      desc: 'Discover amazing views of Kutch.'
    },
    {
      name: 'Dholavira',
      gu: 'ધોળાવીરા',
      image: 'photo-1461360370896-922624d12aa1',
      desc: 'Explore the ancient Indus Valley city.'
    }
  ];

  const services = [
    ['🏨', 'Hotels & Resorts', 'હોટેલ્સ અને રિસોર્ટ્સ'],
    ['🚕', 'Taxi Services', 'ટેક્સી સેવાઓ'],
    ['🏍️', 'Bike Rental', 'બાઈક રેન્ટલ'],
    ['🧭', 'Tour Packages', 'ટૂર પેકેજ']
  ];

  return (
    <div className="website">
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body { font-family: Arial, sans-serif; }
        .website { color: #172b32; }
        .topbar {
          background: #10272c; color: white;
          padding: 10px 7%; font-size: 12px;
          display: flex; justify-content: space-between;
        }
        header {
          padding: 18px 7%; display: flex;
          justify-content: space-between; align-items: center;
          background: white; position: sticky; top: 0;
          z-index: 10; box-shadow: 0 2px 12px #0001;
        }
        .logo { font-size: 23px; font-weight: 900; color: #173b40; }
        .logo span { color: #d39a43; }
        nav { display: flex; align-items: center; gap: 25px; }
        nav a { text-decoration: none; color: #253b40; font-size: 14px; font-weight: 600; }
        .lang {
          background: #d29b48; border: none; padding: 11px 16px;
          border-radius: 5px; cursor: pointer; font-weight: bold;
        }
        .menu { display: none; border: 0; background: none; font-size: 25px; }
        .hero {
          min-height: 570px; display: flex; align-items: center;
          padding: 70px 9%; color: white;
          background: linear-gradient(90deg,#071b22dd,#071b2250),
          url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1800&q=85') center/cover;
        }
        .hero-content { max-width: 650px; }
        .tag { color: #f0c078; letter-spacing: 4px; font-size: 13px; font-weight: bold; }
        h1 { font-size: clamp(42px,6vw,72px); line-height: 1.12; margin: 22px 0; }
        .hero p { font-size: 18px; line-height: 1.8; color: #f1f1f1; }
        .primary {
          display: inline-block; background: #d49b45; color: #10272c;
          padding: 16px 28px; margin-top: 30px; border-radius: 4px;
          text-decoration: none; font-weight: bold;
        }
        section { padding: 80px 8%; }
        .heading { text-align: center; margin-bottom: 40px; }
        .heading small { color: #c38a38; font-weight: bold; letter-spacing: 3px; }
        .heading h2 { font-size: 36px; margin-top: 12px; color: #173b40; }
        .heading p { color: #68777a; margin-top: 12px; }
        .about {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 45px; align-items: center;
        }
        .about img { width: 100%; height: 350px; object-fit: cover; border-radius: 8px; }
        .about h2 { font-size: 35px; margin: 15px 0; }
        .about p { color: #647276; line-height: 1.9; }
        .places { background: #f5f7f5; }
        .cards {
          display: grid; grid-template-columns: repeat(4,1fr); gap: 22px;
        }
        .place-card {
          background: white; border-radius: 9px; overflow: hidden;
          box-shadow: 0 5px 25px #0000000c; transition: .25s;
        }
        .place-card:hover { transform: translateY(-7px); }
        .place-card img { width: 100%; height: 210px; object-fit: cover; }
        .place-card h3 { padding: 17px 16px 8px; font-size: 19px; }
        .place-card p { padding: 0 16px 20px; color: #718084; font-size: 14px; line-height: 1.6; }
        .services { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; }
        .service {
          text-align: center; padding: 35px 15px; border: 1px solid #e8ece8;
          border-radius: 8px; background: white;
        }
        .service b { display: block; font-size: 38px; margin-bottom: 18px; }
        .service h3 { font-size: 17px; }
        .gallery { background: #f5f7f5; }
        .gallery-grid {
          display: grid; grid-template-columns: 2fr 1fr 1fr;
          grid-template-rows: 190px 190px; gap: 12px;
        }
        .gallery-grid img { width: 100%; height: 100%; object-fit: cover; border-radius: 6px; }
        .gallery-grid img:first-child { grid-row: span 2; }
        .contact { background: #173b40; color: white; text-align: center; }
        .contact h2 { font-size: 36px; margin-bottom: 15px; }
        .contact p { color: #d3dddd; line-height: 1.8; }
        footer { background: #10272c; color: white; padding: 30px 8%; text-align: center; }
        footer p { color: #b8c5c5; font-size: 13px; margin-top: 12px; }
        @media(max-width:900px) {
          .cards,.services { grid-template-columns: repeat(2,1fr); }
          nav { gap: 12px; }
        }
        @media(max-width:650px) {
          .topbar { justify-content: center; }
          header { padding: 15px 5%; }
          .logo { font-size: 19px; }
          .menu { display: block; }
          nav {
            display: ${menu ? 'flex' : 'none'};
            position: absolute; top: 65px; left: 0; right: 0;
            background: white; padding: 25px; flex-direction: column;
            align-items: stretch; box-shadow: 0 8px 12px #0001;
          }
          nav a { padding: 8px; }
          .hero { min-height: 510px; padding: 60px 7%; }
          .hero p { font-size: 16px; }
          section { padding: 60px 6%; }
          .about { grid-template-columns: 1fr; }
          .about h2 { font-size: 29px; }
          .cards { grid-template-columns: 1fr; }
          .services { grid-template-columns: repeat(2,1fr); }
          .gallery-grid { grid-template-columns: 1fr 1fr; grid-template-rows: 170px 140px; }
          .gallery-grid img:first-child { grid-row: auto; }
        }
      `}</style>

      <div className="topbar">
        <span>{t('Welcome to Kutch, Gujarat','કચ્છ, ગુજરાતમાં આપનું સ્વાગત છે')}</span>
        <span>{t('Explore • Experience • Discover','ફરો • માણો • જાણો')}</span>
      </div>

      <header>
        <div className="logo">RIDE AROUND <span>KUTCH</span></div>
        <button className="menu" onClick={() => setMenu(!menu)}>☰</button>
        <nav>
          <a href="#home" onClick={() => setMenu(false)}>{t('Home','હોમ')}</a>
          <a href="#about" onClick={() => setMenu(false)}>{t('About','અમારા વિશે')}</a>
          <a href="#places" onClick={() => setMenu(false)}>{t('Places','પ્રવાસન સ્થળો')}</a>
          <a href="#services" onClick={() => setMenu(false)}>{t('Services','સેવાઓ')}</a>
          <a href="#gallery" onClick={() => setMenu(false)}>{t('Gallery','ગેલેરી')}</a>
          <button className="lang" onClick={() => setGujarati(!gujarati)}>
            {gujarati ? 'English' : 'ગુજરાતી'}
          </button>
        </nav>
      </header>

      <main>
        <div className="hero" id="home">
          <div className="hero-content">
            <div className="tag">WELCOME TO KUTCH</div>
            <h1>{t('Discover the Magic of Kutch','કચ્છની અદભુત સુંદરતાને માણો')}</h1>
            <p>{t(
              'Explore the White Desert, beautiful beaches, rich culture and unforgettable destinations of Gujarat.',
              'સફેદ રણ, સુંદર દરિયાકિનારા, સમૃદ્ધ સંસ્કૃતિ અને ગુજરાતનાં યાદગાર સ્થળોની સફર કરો.'
            )}</p>
            <a className="primary" href="#places">{t('EXPLORE KUTCH →','કચ્છની સફર કરો →')}</a>
          </div>
        </div>

        <section id="about">
          <div className="about">
            <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80" alt="Kutch landscape"/>
            <div>
              <small style={{color:'#c38a38',letterSpacing:3}}>ABOUT KUTCH</small>
              <h2>{t('A Land of Wonders','અદભુત ધરતી કચ્છ')}</h2>
              <p>{t(
                'Kutch is a destination of endless beauty, colourful traditions, historic places and unforgettable landscapes. Discover its unique charm and experience Gujarat like never before.',
                'કચ્છ અદભુત કુદરતી સૌંદર્ય, રંગબેરંગી પરંપરાઓ, ઐતિહાસિક સ્થળો અને યાદગાર પ્રવાસનો ખજાનો છે. આવો, કચ્છની અનોખી સુંદરતાનો અનુભવ કરીએ.'
              )}</p>
              <a className="primary" href="#places">{t('Discover More','વધુ જાણો')}</a>
            </div>
          </div>
        </section>

        <section className="places" id="places">
          <div className="heading">
            <small>EXPLORE DESTINATIONS</small>
            <h2>{t('Popular Places','પ્રસિદ્ધ પ્રવાસન સ્થળો')}</h2>
            <p>{t('Discover the beautiful destinations of Kutch.','કચ્છનાં સુંદર પ્રવાસન સ્થળો શોધો.')}</p>
          </div>
          <div className="cards">
            {places.map((place) => (
              <article className="place-card" key={place.name}>
                <img
                  src={`https://images.unsplash.com/${place.image}?auto=format&fit=crop&w=700&q=80`}
                  alt={place.name}
                />
                <h3>{t(place.name,place.gu)}</h3>
                <p>{t(place.desc, 'કચ્છના આ સુંદર સ્થળની મુલાકાત લો અને યાદગાર અનુભવ મેળવો.')}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="services">
          <div className="heading">
            <small>WHAT WE OFFER</small>
            <h2>{t('Explore Our Services','અમારી સેવાઓ')}</h2>
            <p>{t('Everything you need for your Kutch journey.','કચ્છની સફર માટે જરૂરી સુવિધાઓ.')}</p>
          </div>
          <div className="services">
            {services.map((service) => (
              <div className="service" key={service[1]}>
                <b>{service[0]}</b>
                <h3>{t(service[1],service[2])}</h3>
              </div>
            ))}
          </div>
        </section>

        <section className="gallery" id="gallery">
          <div className="heading">
            <small>PHOTO STORIES</small>
            <h2>{t('Beautiful Kutch','સુંદર કચ્છ')}</h2>
            <p>{t('A glimpse of the land of culture and nature.','કુદરત અને સંસ્કૃતિની ધરતીની એક ઝલક.')}</p>
          </div>
          <div className="gallery-grid">
            <img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80" alt="Landscape"/>
            <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80" alt="Beach"/>
            <img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80" alt="Mountains"/>
            <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=600&q=80" alt="Nature"/>
            <img src="https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80" alt="Heritage"/>
          </div>
        </section>

        <section className="contact" id="contact">
          <h2>{t('Explore Kutch With Us','અમારી સાથે કચ્છની સફર કરો')}</h2>
          <p>{t(
            'Discover amazing places, local culture and unforgettable experiences.',
            'અદભુત સ્થળો, સ્થાનિક સંસ્કૃતિ અને યાદગાર અનુભવો શોધો.'
          )}</p>
          <a className="primary" href="#home">{t('BACK TO TOP ↑','ઉપર જાઓ ↑')}</a>
        </section>
      </main>

      <footer>
        <div className="logo" style={{color:'white'}}>RIDE AROUND <span>KUTCH</span></div>
        <p>© {new Date().getFullYear()} Ride Around Kutch. {t('All Rights Reserved.','તમામ અધિકારો સુરક્ષિત.')}</p>
        <p>{t('Discover the Beauty of Kutch, Gujarat','કચ્છ, ગુજરાતની સુંદરતાને માણો')}</p>
      </footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

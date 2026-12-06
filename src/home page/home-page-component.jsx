import React from "react";

function HomePage() {
  return (
    <div className="liko-page">
      {/* NAVIGATION */}
      <nav className="navbar">
        <a href="#home" className="logo">
          LIKO<span>♥</span>
          <small>LOVE INSURANCE KONGU</small>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <a href="#join" className="nav-button">
          Join LIKO <span>♥</span>
        </a>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-tag">♥ WELCOME TO LOVE INSURANCE KONGU</div>

          <h1>
            Love is an emotion.
            <br />
            <span>LIKO is a protection.</span>
          </h1>

          <p>
            Welcome to LIKO – Love Insurance Kongu! A fun and friendly space
            where friendship, memories, trust and happiness come together.
            Because every beautiful connection deserves a little extra care.
          </p>

          <div className="hero-buttons">
            <a href="#join" className="primary-button">
              Discover LIKO ♥
            </a>

            <a href="#about" className="secondary-button">
              Explore More →
            </a>
          </div>

          <div className="hero-note">
            ✨ Made with love, for the Kongu community.
          </div>
        </div>

        <div className="hero-visual">
          <div className="heart-circle">
            <span className="big-heart">♥</span>
            <span className="floating-heart heart-one">♥</span>
            <span className="floating-heart heart-two">♥</span>
            <span className="floating-heart heart-three">♥</span>
            <div className="heart-caption">
              <strong>LOVE</strong>
              <small>CARE • TRUST • TOGETHER</small>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about section" id="about">
        <div className="section-tag">ABOUT LIKO</div>

        <h2>
          More than just a name,
          <span> it's a feeling.</span>
        </h2>

        <p className="section-description">
          LIKO stands for Love Insurance Kongu. We believe that the best college
          memories are built through meaningful connections, genuine friendships
          and unforgettable experiences. Our idea is to celebrate love, care and
          togetherness in a fun and positive way.
        </p>

        <div className="about-cards">
          <div className="info-card">
            <div className="card-icon">💗</div>
            <h3>Love</h3>
            <p>Celebrate meaningful connections and special moments.</p>
          </div>

          <div className="info-card">
            <div className="card-icon">🤝</div>
            <h3>Trust</h3>
            <p>Build relationships with honesty, respect and care.</p>
          </div>

          <div className="info-card">
            <div className="card-icon">✨</div>
            <h3>Memories</h3>
            <p>Make every moment count and create lasting memories.</p>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features section" id="features">
        <div className="section-tag">WHY LIKO?</div>

        <h2>
          A little love,
          <span> a lot of happiness.</span>
        </h2>

        <div className="feature-grid">
          <div className="feature-card">
            <span>💌</span>
            <h3>Love Letters</h3>
            <p>Share sweet messages and express your feelings.</p>
          </div>

          <div className="feature-card">
            <span>🫶</span>
            <h3>Friendship Zone</h3>
            <p>Celebrate friendship and meaningful connections.</p>
          </div>

          <div className="feature-card">
            <span>🎉</span>
            <h3>Fun Activities</h3>
            <p>Enjoy exciting activities and memorable experiences.</p>
          </div>

          <div className="feature-card">
            <span>💝</span>
            <h3>Special Moments</h3>
            <p>Celebrate the little things that make life beautiful.</p>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section section" id="how-it-works">
        <div className="section-tag">HOW IT WORKS</div>

        <h2>
          Your journey with
          <span> LIKO starts here.</span>
        </h2>

        <div className="steps">
          <div className="step">
            <div className="step-number">01</div>
            <h3>Discover</h3>
            <p>Explore the world of LIKO and learn about us.</p>
          </div>

          <div className="step">
            <div className="step-number">02</div>
            <h3>Connect</h3>
            <p>Meet people and build meaningful connections.</p>
          </div>

          <div className="step">
            <div className="step-number">03</div>
            <h3>Celebrate</h3>
            <p>Enjoy moments filled with friendship and happiness.</p>
          </div>
        </div>
      </section>

      {/* JOIN SECTION */}
      <section className="join-section" id="join">
        <div className="join-content">
          <span>♥ SPREAD THE LOVE ♥</span>

          <h2>
            Every connection
            <br />
            has a story.
          </h2>

          <p>
            Be part of something special. Discover LIKO and make your Kongu
            memories unforgettable.
          </p>

          <a href="mailto:liko@example.com" className="join-button">
            Get in Touch ♥
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-logo">
          LIKO<span>♥</span>
          <small>LOVE INSURANCE KONGU</small>
        </div>

        <p>Made with ♥ for love, friendship and happiness.</p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
        </div>

        <div className="copyright">
          © {new Date().getFullYear()} LIKO - Love Insurance Kongu. All rights
          reserved.
        </div>

        <small className="disclaimer">
          LIKO is a fun community concept, not a real insurance provider.
        </small>
      </footer>
    </div>
  );
}

export default HomePage;

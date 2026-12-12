import "./about.css";

const About = () => {
  const rules = [
    {
      icon: "🤝",
      title: "Respect Everyone",
      description:
        "Treat every student with kindness. Respect different opinions, backgrounds, and perspectives.",
    },
    {
      icon: "🔒",
      title: "Protect Privacy",
      description:
        "Never share sensitive personal information, passwords, phone numbers, or private conversations without permission.",
    },
    {
      icon: "🚫",
      title: "No Offensive Content",
      description:
        "Hate speech, bullying, harassment, discrimination, abusive language, and offensive posts are strictly prohibited.",
    },
    {
      icon: "📵",
      title: "No Inappropriate Content",
      description:
        "Do not post adult content, violent content, disturbing images, or anything inappropriate for a college community.",
    },
    {
      icon: "✅",
      title: "Be Genuine",
      description:
        "Use your real identity and provide honest information. Fake profiles and impersonation are not allowed.",
    },
    {
      icon: "🛡️",
      title: "Report Misconduct",
      description:
        "If you notice suspicious accounts, harassment, or rule violations, report them to the platform administrators.",
    },
  ];

  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="about-hero">
        <span className="about-tag">OUR COMMUNITY</span>
        <h1>More Than Just a College App.</h1>
        <p>
          A place where friendships begin, connections grow, and college life
          becomes more meaningful.
        </p>
      </section>

      {/* About Section */}
      <section className="about-content">
        <div className="about-text">
          <h2>
            What is <span className="highlight-text">Friend Matching?</span>
          </h2>
          <p>
            Friend Matching is a student-focused social networking platform
            designed exclusively for Kongu College students. It helps students
            discover new people, find friends with similar interests, share
            experiences, and build meaningful connections within their college
            community.
          </p>
          <p>
            Whether you are a fresher looking for new friends or a student
            interested in connecting with people from other departments, this
            platform makes meeting fellow students easier.
          </p>
        </div>

        <div className="about-highlight">
          <h3>One Campus.</h3>
          <h3>Many Connections.</h3>
          <h3>Endless Friendships.</h3>
          <span>💙</span>
        </div>
      </section>

      {/* Features */}
      <section className="about-features">
        <h2>Why Friend Matching?</h2>
        <div className="feature-grid">
          <div className="feature-card">
            <span>👥</span>
            <h3>Meet Students</h3>
            <p>
              Discover and connect with students from different departments.
            </p>
          </div>

          <div className="feature-card">
            <span>💬</span>
            <h3>Build Connections</h3>
            <p>Start conversations and make new college friendships.</p>
          </div>

          <div className="feature-card">
            <span>🎯</span>
            <h3>Shared Interests</h3>
            <p>Find people who share your hobbies, interests, and passions.</p>
          </div>
        </div>
      </section>

      {/* Community Rules */}
      <section className="about-rules">
        <div className="rules-heading">
          <span className="about-tag">COMMUNITY GUIDELINES</span>
          <h2>Our Community Rules</h2>
          <p>
            A great community starts with respect. Follow these rules to keep
            our platform safe, friendly, and welcoming.
          </p>
        </div>

        <div className="rules-grid">
          {rules.map((rule, index) => (
            <div className="rule-card" key={index}>
              <span className="rule-icon">{rule.icon}</span>
              <h3>{rule.title}</h3>
              <p>{rule.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Warning Section */}
      <section className="about-warning">
        <h2>Let's Keep This Community Safe.</h2>
        <p>
          Any account found violating community guidelines may face content
          removal, temporary suspension, or permanent account termination
          depending on the severity of the violation.
        </p>
        <p>
          Remember: Behind every profile is a real student. Think before you
          post, respect others, and make this community a better place.
        </p>
      </section>

      {/* Footer */}
      <footer className="about-footer">
        <h3>Friend Matching 💙</h3>
        <p>Connect. Communicate. Create Friendships.</p>
        <span>Made for the Kongu College Community.</span>
      </footer>
    </div>
  );
};

export default About;

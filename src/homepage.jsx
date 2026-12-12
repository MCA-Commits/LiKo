import { useState } from "react";
import Profile from "./Profile.jsx";
import "./homepage.css";
import likoLogo from "./assets/liko-logo.png";

const posts = [
  {
    id: 1,
    name: "Arun Kumar",
    username: "@arunkumar",
    time: "15 minutes ago",
    avatar: "AK",
    color: "#346cc7",
    content:
      "College life becomes more beautiful when you have amazing friends. Let's create some unforgettable memories together! 💙",
    likes: 124,
    comments: 18,
    tag: "College Life",
  },
  {
    id: 2,
    name: "Priya S",
    username: "@priya_s",
    time: "1 hour ago",
    avatar: "PS",
    color: "#6bcf44",
    content:
      "A new day, new opportunities and new memories. Wishing everyone a wonderful day! ✨",
    likes: 89,
    comments: 12,
    tag: "Daily Updates",
  },
  {
    id: 3,
    name: "Karthik R",
    username: "@karthik_r",
    time: "3 hours ago",
    avatar: "KR",
    color: "#8756c9",
    content:
      "Looking forward to meeting new people and making great connections through LIKO! 🤝",
    likes: 56,
    comments: 9,
    tag: "Community",
  },
];

const friends = [
  { name: "Vijay", initials: "V", color: "#346cc7" },
  { name: "Harish", initials: "H", color: "#8756c9" },
  { name: "Priya", initials: "P", color: "#ed729f" },
  { name: "Nithya", initials: "N", color: "#d69b37" },
  { name: "Arun", initials: "A", color: "#399d72" },
];

function HomePage({ user, onUserUpdated, onLogout }) {
  const [activePage, setActivePage] = useState("home");
  const [darkTheme, setDarkTheme] = useState(() => {
    try {
      return localStorage.getItem(`liko-dark-theme-${user._id || user.username}`) === "true";
    } catch {
      return false;
    }
  });
  const profilePages = ["profile", "discover", "communities", "events", "about", "settings"];

  return (
    <div className={darkTheme ? "liko-app app-dark" : "liko-app"}>
      {/* LEFT SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <img src={likoLogo} alt="" className="brand-logo" />
          <div>
            <h2>
              LIKO<span>.</span>
            </h2>
            <small>LOVE INSURANCE KONGU</small>
          </div>
        </div>

        <div className="sidebar-heading">MENU</div>

        <nav className="sidebar-menu">
          <button type="button" onClick={() => setActivePage("home")} className={activePage === "home" ? "menu-item active" : "menu-item"}>
            <span>⌂</span> Home
          </button>
          <button type="button" onClick={() => setActivePage("feed")} className={activePage === "feed" ? "menu-item active" : "menu-item"}>
            <span>▤</span> News Feed
          </button>
          <button type="button" onClick={() => setActivePage("discover")} className={activePage === "discover" ? "menu-item active" : "menu-item"}>
            <span>⌕</span> Discover People
          </button>
          <button type="button" onClick={() => setActivePage("messages")} className={activePage === "messages" ? "menu-item active" : "menu-item"}>
            <span>✉</span> Messages
            <span className="menu-count">3</span>
          </button>
          <button type="button" onClick={() => setActivePage("friends")} className={activePage === "friends" ? "menu-item active" : "menu-item"}>
            <span>♧</span> Friends
          </button>
          <button type="button" onClick={() => setActivePage("communities")} className={activePage === "communities" ? "menu-item active" : "menu-item"}>
            <span>◎</span> Communities
          </button>
          <button type="button" onClick={() => setActivePage("events")} className={activePage === "events" ? "menu-item active" : "menu-item"}>
            <span>▦</span> Events
          </button>
          <button type="button" onClick={() => setActivePage("notifications")} className={activePage === "notifications" ? "menu-item active" : "menu-item"}>
            <span>♧</span> Notifications
          </button>
        </nav>

        <div className="sidebar-heading">PERSONAL</div>

        <nav className="sidebar-menu">
          <button type="button" onClick={() => setActivePage("profile")} className={activePage === "profile" ? "menu-item active" : "menu-item"}>
            <span>♙</span> My Profile
          </button>
          <button type="button" onClick={() => setActivePage("about")} className={activePage === "about" ? "menu-item active" : "menu-item"}>
            <span>ⓘ</span> About LIKO
          </button>
          <button type="button" onClick={() => setActivePage("settings")} className={activePage === "settings" ? "menu-item active" : "menu-item"}>
            <span>⚙</span> Settings
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <div className="promo-heart">♥</div>
            <h3>Stay Connected!</h3>
            <p>Make new friends and create beautiful memories.</p>
            <button type="button" onClick={() => setActivePage("friends")}>Explore Friends →</button>
          </div>

          <div className="sidebar-user">
            <div className="user-avatar">
              {user.name?.charAt(0).toUpperCase() || "L"}
            </div>
            <div className="user-details">
              <strong>{user.name}</strong>
              <small>{user.department} Student</small>
            </div>
            <button
              type="button"
              className="logout-button"
              onClick={onLogout}
              aria-label="Log out"
              title="Log out"
            >
              ↗
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main-area" id="home">
        {/* TOP NAVBAR */}
        <header className="topbar">
          <div className="mobile-brand">
            LIKO<span>.</span>
          </div>

          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search people, posts and communities..."
            />
          </div>

          <div className="topbar-actions">
            <button className="top-icon" aria-label="Notifications" onClick={() => setActivePage("notifications")}>
              ♧
            </button>
            <button className="top-icon" aria-label="Messages" onClick={() => setActivePage("messages")}>
              ✉
            </button>
            <button className="top-avatar" aria-label="Open profile" onClick={() => setActivePage("profile")}>
              {user.name?.charAt(0).toUpperCase() || "L"}
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {profilePages.includes(activePage) ? (
            <Profile
              key={activePage}
              user={user}
              onUserUpdated={onUserUpdated}
              onLogout={onLogout}
              onThemeChange={setDarkTheme}
              embedded
              initialTab={activePage}
            />
          ) : activePage === "messages" || activePage === "notifications" ? (
            <section className="empty-feature-page">
              <span>{activePage === "messages" ? "✉" : "♧"}</span>
              <h1>{activePage === "messages" ? "Messages" : "Notifications"}</h1>
              <p>{activePage === "messages" ? "Your campus conversations will appear here." : "You’re all caught up. New campus updates will appear here."}</p>
              <button type="button" onClick={() => setActivePage("home")}>Back to Home</button>
            </section>
          ) : (
            <>
          {/* WELCOME BANNER */}
          <section className="welcome-banner">
            <div className="welcome-content">
              <span className="welcome-tag">♥ YOUR COMMUNITY, YOUR SPACE</span>
              <h1>Welcome to LIKO!</h1>
              <p>
                Connect with friends, share your moments and create
                unforgettable memories.
              </p>
              <button type="button" onClick={() => setActivePage("feed")} className="welcome-button">
                Explore Community →
              </button>
            </div>

            <div className="welcome-art">
              <div className="art-circle">
                <span>♥</span>
              </div>
              <div className="art-dot dot-one"></div>
              <div className="art-dot dot-two"></div>
              <div className="art-dot dot-three"></div>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon blue-icon">♧</div>
              <div>
                <small>Community Members</small>
                <h2>2,450+</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green-icon">✉</div>
              <div>
                <small>Messages</small>
                <h2>128</h2>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple-icon">♡</div>
              <div>
                <small>New Connections</small>
                <h2>56</h2>
              </div>
            </div>
          </section>

          {/* TWO COLUMN CONTENT */}
          <div className="content-grid">
            {/* NEWS FEED */}
            <section className="feed-section" id="feed">
              <div className="section-header">
                <div>
                  <h2>Community Feed</h2>
                  <p>See what's happening around you.</p>
                </div>
                <button className="filter-button">Latest⌄</button>
              </div>

              {/* CREATE POST */}
              <div className="create-post">
                <div className="user-avatar">S</div>
                <input
                  type="text"
                  placeholder="What's on your mind?"
                  readOnly
                />
                <button className="post-button">+ Create Post</button>

                <div className="post-options">
                  <button>▧ Photo</button>
                  <button>☺ Feeling</button>
                  <button>♧ Activity</button>
                </div>
              </div>

              {/* POSTS */}
              {posts.map((post) => (
                <article className="post-card" key={post.id}>
                  <div className="post-header">
                    <div
                      className="post-avatar"
                      style={{ background: post.color }}
                    >
                      {post.avatar}
                    </div>

                    <div className="post-user">
                      <strong>{post.name}</strong>
                      <small>
                        {post.username} · {post.time}
                      </small>
                    </div>

                    <button className="more-button">•••</button>
                  </div>

                  <p className="post-content">{post.content}</p>

                  <span className="post-tag">#{post.tag}</span>

                  <div className="post-stats">
                    <span>♡ {post.likes} Likes</span>
                    <span>{post.comments} Comments</span>
                  </div>

                  <div className="post-actions">
                    <button>♡ Like</button>
                    <button>▢ Comment</button>
                    <button>↗ Share</button>
                  </div>
                </article>
              ))}
            </section>

            {/* RIGHT SIDEBAR */}
            <aside className="right-panel">
              {/* ONLINE FRIENDS */}
              <div className="panel-card" id="friends">
                <div className="panel-heading">
                  <h3>Online Friends</h3>
                  <a href="#friends">See all</a>
                </div>

                {friends.map((friend) => (
                  <div className="friend-item" key={friend.name}>
                    <div
                      className="friend-avatar"
                      style={{ background: friend.color }}
                    >
                      {friend.initials}
                      <span className="online-dot"></span>
                    </div>

                    <div className="friend-info">
                      <strong>{friend.name}</strong>
                      <small>Active now</small>
                    </div>

                    <button
                      className="chat-icon"
                      aria-label={`Message ${friend.name}`}
                    >
                      ✉
                    </button>
                  </div>
                ))}
              </div>

              {/* COMMUNITIES */}
              <div className="panel-card" id="communities">
                <div className="panel-heading">
                  <h3>Popular Communities</h3>
                  <button type="button" onClick={() => setActivePage("communities")}>Explore</button>
                </div>

                <div className="community-item">
                  <div className="community-icon blue-icon">🎓</div>
                  <div>
                    <strong>KEC Students</strong>
                    <small>1.2k Members</small>
                  </div>
                </div>

                <div className="community-item">
                  <div className="community-icon green-icon">💻</div>
                  <div>
                    <strong>Tech Community</strong>
                    <small>850 Members</small>
                  </div>
                </div>

                <div className="community-item">
                  <div className="community-icon purple-icon">🎉</div>
                  <div>
                    <strong>College Events</strong>
                    <small>650 Members</small>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="right-footer">
                <button type="button" onClick={() => setActivePage("about")}>About LIKO</button>
                <a href="#privacy">Privacy</a>
                <a href="#terms">Terms</a>
                <p>© 2026 LIKO Community</p>
              </div>
            </aside>
          </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default HomePage;

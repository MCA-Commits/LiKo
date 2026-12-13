import { useCallback, useEffect, useMemo, useState } from "react";
import Profile from "./Profile.jsx";
import Friends from "./Friends.jsx";
import NewsFeed from "./NewsFeed.jsx";
import Notifications from "./Notifications.jsx";
import { apiRequest } from "./api.js";
import "./homepage.css";
import likoLogo from "./assets/liko-logo.png";

function HomePage({ user, onUserUpdated, onLogout }) {
  const [activePage, setActivePage] = useState("home");
  const [friendsInitialTab, setFriendsInitialTab] = useState("friends");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchData, setSearchData] = useState({ people: [], posts: [] });
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [darkTheme, setDarkTheme] = useState(() => {
    try {
      return localStorage.getItem(`liko-dark-theme-${user._id || user.username}`) === "true";
    } catch {
      return false;
    }
  });
  const profilePages = ["profile", "discover", "communities", "events", "about", "settings"];

  const updateUnreadCount = useCallback((count) => setUnreadNotifications(count), []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setSearchData({ people: [], posts: [] });
      setSearchError("");
      setSearchLoading(false);
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setSearchLoading(true);
      setSearchError("");
      Promise.all([apiRequest("/users/discover"), apiRequest("/posts")])
        .then(([{ people }, { posts }]) => {
          if (!cancelled) setSearchData({ people, posts });
        })
        .catch((error) => {
          if (!cancelled) setSearchError(error.message || "Search could not be completed.");
        })
        .finally(() => {
          if (!cancelled) setSearchLoading(false);
        });
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return [];
    const people = searchData.people
      .filter((person) => `${person.name} ${person.username} ${person.department} ${person.college}`.toLocaleLowerCase().includes(query))
      .slice(0, 5)
      .map((person) => ({ type: "Person", title: person.name, detail: `@${person.username} · ${person.department}`, page: "discover" }));
    const posts = searchData.posts
      .filter((post) => `${post.text || ""} ${post.author?.name || ""} ${post.author?.username || ""}`.toLocaleLowerCase().includes(query))
      .slice(0, 5)
      .map((post) => ({ type: "Post", title: post.author?.name || "Community post", detail: post.text || "Shared media", page: "feed" }));
    const communities = ["KEC Students", "Tech Community", "College Events"]
      .filter((name) => name.toLocaleLowerCase().includes(query))
      .map((name) => ({ type: "Community", title: name, detail: "Explore campus communities", page: "communities" }));
    return [...people, ...posts, ...communities];
  }, [searchData, searchQuery]);

  useEffect(() => {
    let cancelled = false;
    const refreshUnreadCount = () => apiRequest("/notifications")
      .then(({ unreadCount }) => {
        if (!cancelled) setUnreadNotifications(unreadCount);
      })
      .catch(() => {});
    refreshUnreadCount();
    const refreshTimer = window.setInterval(refreshUnreadCount, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(refreshTimer);
    };
  }, []);

  const openFriends = useCallback((tab = "friends") => {
    setFriendsInitialTab(tab);
    setActivePage("friends");
  }, []);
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
            <small>LINKING INTEREST KONGU ONLINE</small>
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
          <button type="button" onClick={() => openFriends("friends")} className={activePage === "friends" ? "menu-item active" : "menu-item"}>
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
            {unreadNotifications > 0 && <span className="menu-count">{unreadNotifications}</span>}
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
            <button type="button" onClick={() => openFriends("friends")}>Explore Friends →</button>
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

          <div className="search-wrap">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search people, posts and communities..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearchQuery("");
                if (event.key === "Enter" && searchResults[0]) {
                  setActivePage(searchResults[0].page);
                  setSearchFocused(false);
                }
              }}
              aria-label="Search people, posts and communities"
              aria-expanded={Boolean(searchQuery.trim() && searchFocused)}
            />
          </div>
          {searchQuery.trim() && searchFocused && (
            <div className="search-results" role="listbox">
              {searchLoading ? <p className="search-status">Searching people and posts...</p>
                : searchError ? <p className="search-status search-error" role="alert">{searchError}</p>
                  : searchResults.length ? searchResults.map((result, index) => (
                    <button type="button" className="search-result" role="option" key={`${result.type}-${result.title}-${index}`} onMouseDown={(event) => event.preventDefault()} onClick={() => {
                      setActivePage(result.page);
                      setSearchFocused(false);
                    }}>
                      <span className="search-result-type">{result.type}</span>
                      <span className="search-result-copy"><strong>{result.title}</strong><small>{result.detail}</small></span>
                    </button>
                  )) : <p className="search-status">No matching people, posts, or communities.</p>}
            </div>
          )}
          </div>

          <div className="topbar-actions">
            <button className="top-icon notification-top-icon" aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ""}`} onClick={() => setActivePage("notifications")}>
              ♧
              {unreadNotifications > 0 && <span className="notification-badge">{unreadNotifications > 99 ? "99+" : unreadNotifications}</span>}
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
          ) : activePage === "friends" ? (
            <Friends key={friendsInitialTab} initialTab={friendsInitialTab} />
          ) : activePage === "feed" ? (
            <NewsFeed user={user} standalone />
          ) : activePage === "notifications" ? (
            <Notifications onUnreadCountChange={updateUnreadCount} onOpenFriends={openFriends} />
          ) : activePage === "messages" ? (
            <section className="empty-feature-page">
              <span>✉</span>
              <h1>Messages</h1>
              <p>Your campus conversations will appear here.</p>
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
            <NewsFeed user={user} />

            {/* RIGHT SIDEBAR */}
            <aside className="right-panel">
              {/* ONLINE FRIENDS */}
              <div className="panel-card" id="friends">
                <div className="panel-heading">
                  <h3>Friends</h3>
                  <button type="button" onClick={() => openFriends("friends")}>See all</button>
                </div>

                <div className="friends-panel-empty">
                  <p>Your campus circle is waiting to grow.</p>
                  <button type="button" onClick={() => openFriends("suggestions")}>Find students →</button>
                </div>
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

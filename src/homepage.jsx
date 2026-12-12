import { useEffect, useRef, useState } from "react";
import Profile from "./Profile.jsx";
import "./homepage.css";
import { apiRequest } from "./api.js";
import likoLogo from "./assets/liko-logo.png";

const maxPostMediaFiles = 4;
const maxPostMediaBytes = 10 * 1024 * 1024;
const acceptedMediaTypes = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];
const postEmojis = ["😀", "😂", "🥰", "🎉", "💙", "🙌", "🔥", "🎓", "📸"];

function formatPostDate(dateValue) {
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

const friends = [
  { name: "Vijay", initials: "V", color: "#346cc7" },
  { name: "Harish", initials: "H", color: "#8756c9" },
  { name: "Priya", initials: "P", color: "#ed729f" },
  { name: "Nithya", initials: "N", color: "#d69b37" },
  { name: "Arun", initials: "A", color: "#399d72" },
];

function HomePage({ user, onUserUpdated, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState("");
  const [postText, setPostText] = useState("");
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [postError, setPostError] = useState("");
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const mediaInputRef = useRef(null);
  const textInputRef = useRef(null);
  const previewUrls = useRef(new Set());
  const [activePage, setActivePage] = useState("home");
  const [darkTheme, setDarkTheme] = useState(() => {
    try {
      return localStorage.getItem(`liko-dark-theme-${user._id || user.username}`) === "true";
    } catch {
      return false;
    }
  });
  const profilePages = ["profile", "discover", "communities", "events", "about", "settings"];

  useEffect(() => {
    let cancelled = false;
    const activePreviewUrls = previewUrls.current;
    apiRequest("/posts")
      .then(({ posts: latestPosts }) => {
        if (!cancelled) setPosts(latestPosts);
      })
      .catch((error) => {
        if (!cancelled) setPostsError(error.message || "Could not load posts.");
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPosts(false);
      });

    return () => {
      cancelled = true;
      activePreviewUrls.forEach((url) => URL.revokeObjectURL(url));
      activePreviewUrls.clear();
    };
  }, []);

  const handleMediaChange = (event) => {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = "";
    if (!files.length) return;

    if (selectedMedia.length + files.length > maxPostMediaFiles) {
      setPostError(`Choose up to ${maxPostMediaFiles} media files per post.`);
      return;
    }
    if (files.some((file) => !acceptedMediaTypes.includes(file.type))) {
      setPostError("Choose JPEG, PNG, GIF, or WebP images, or MP4, WebM, or MOV videos.");
      return;
    }
    if (files.some((file) => file.size > maxPostMediaBytes)) {
      setPostError("Each media file must be 10 MB or smaller.");
      return;
    }

    const additions = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      return { file, previewUrl };
    });
    setSelectedMedia((current) => [...current, ...additions]);
    setPostError("");
  };

  const removeSelectedMedia = (previewUrl) => {
    URL.revokeObjectURL(previewUrl);
    previewUrls.current.delete(previewUrl);
    setSelectedMedia((current) => current.filter((item) => item.previewUrl !== previewUrl));
  };

  const closeComposer = () => {
    if (isSubmittingPost) return;
    selectedMedia.forEach(({ previewUrl }) => {
      URL.revokeObjectURL(previewUrl);
      previewUrls.current.delete(previewUrl);
    });
    setSelectedMedia([]);
    setPostText("");
    setPostError("");
    setShowEmojiPicker(false);
    setIsComposerOpen(false);
  };

  const insertEmoji = (emoji) => {
    const input = textInputRef.current;
    const start = input?.selectionStart ?? postText.length;
    const end = input?.selectionEnd ?? start;
    setPostText(`${postText.slice(0, start)}${emoji}${postText.slice(end)}`);
    requestAnimationFrame(() => {
      input?.focus();
      input?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const handleCreatePost = async (event) => {
    event.preventDefault();
    const text = postText.trim();
    if (!text && selectedMedia.length === 0) {
      setPostError("Write something or add media before posting.");
      return;
    }

    const formData = new FormData();
    formData.append("text", text);
    selectedMedia.forEach(({ file }) => formData.append("media", file));

    setIsSubmittingPost(true);
    setPostError("");
    try {
      const { post } = await apiRequest("/posts", {
        method: "POST",
        body: formData,
      });
      setPosts((current) => [post, ...current]);
      setPostText("");
      selectedMedia.forEach(({ previewUrl }) => {
        URL.revokeObjectURL(previewUrl);
        previewUrls.current.delete(previewUrl);
      });
      setSelectedMedia([]);
      setShowEmojiPicker(false);
      setIsComposerOpen(false);
    } catch (error) {
      setPostError(error.message || "Could not publish your post.");
    } finally {
      setIsSubmittingPost(false);
    }
  };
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
                <div className="feed-header-actions">
                  <button type="button" className="filter-button">Latest⌄</button>
                  <button type="button" className="open-composer-button" onClick={() => setIsComposerOpen(true)}>
                    + Create post
                  </button>
                </div>
              </div>

              {isComposerOpen && (
                <div
                  className="composer-backdrop"
                  onMouseDown={(event) => {
                    if (event.target === event.currentTarget) closeComposer();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") closeComposer();
                  }}
                >
                  <section className="composer-dialog" role="dialog" aria-modal="true" aria-labelledby="create-post-title">
                    <div className="composer-dialog-header">
                      <div>
                        <h3 id="create-post-title">Create a post</h3>
                        <p>Share a moment with your community.</p>
                      </div>
                      <button type="button" className="composer-close-button" onClick={closeComposer} aria-label="Close post composer">×</button>
                    </div>
              <form className="create-post" onSubmit={handleCreatePost}>
                <div className="composer-input-row">
                  <div className="user-avatar">
                    {user.name?.charAt(0).toUpperCase() || "L"}
                  </div>
                  <textarea
                    ref={textInputRef}
                    autoFocus
                    value={postText}
                    onChange={(event) => setPostText(event.target.value)}
                    maxLength={500}
                    placeholder={`What's happening, ${user.name || "there"}?`}
                    aria-label="Write a post"
                    rows={3}
                  />
                </div>

                {selectedMedia.length > 0 && (
                  <div className={`selected-media media-count-${selectedMedia.length}`}>
                    {selectedMedia.map(({ file, previewUrl }) => (
                      <div className="media-preview" key={previewUrl}>
                        {file.type.startsWith("video/") ? (
                          <video src={previewUrl} controls preload="metadata" />
                        ) : (
                          <img src={previewUrl} alt={file.name} />
                        )}
                        <button
                          type="button"
                          className="remove-media-button"
                          onClick={() => removeSelectedMedia(previewUrl)}
                          aria-label={`Remove ${file.name}`}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <input
                  ref={mediaInputRef}
                  className="media-input"
                  type="file"
                  accept={acceptedMediaTypes.join(",")}
                  multiple
                  onChange={handleMediaChange}
                  aria-label="Select images or videos"
                  hidden
                />

                {showEmojiPicker && (
                  <div className="emoji-picker" aria-label="Choose an emoji">
                    {postEmojis.map((emoji) => (
                      <button
                        type="button"
                        key={emoji}
                        onClick={() => insertEmoji(emoji)}
                        aria-label={`Insert ${emoji}`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

                <div className="composer-footer">
                  <div className="post-options">
                    <button
                      type="button"
                      onClick={() => mediaInputRef.current?.click()}
                      disabled={isSubmittingPost}
                    >
                      ▧ Add media
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowEmojiPicker((current) => !current)}
                      aria-expanded={showEmojiPicker}
                    >
                      ☺ Emoji
                    </button>
                    <span>{selectedMedia.length}/{maxPostMediaFiles} files</span>
                  </div>
                  <div className="composer-submit">
                    <span>{postText.length}/500</span>
                    <button
                      className="post-button"
                      type="submit"
                      disabled={isSubmittingPost}
                    >
                      {isSubmittingPost ? "Posting..." : "Create Post"}
                    </button>
                  </div>
                </div>

                {postError && <p className="composer-error" role="alert">{postError}</p>}
              </form>
                  </section>
                </div>
              )}

              {isLoadingPosts ? (
                <p className="feed-message">Loading posts...</p>
              ) : postsError ? (
                <p className="feed-message feed-error" role="alert">{postsError}</p>
              ) : posts.length === 0 ? (
                <p className="feed-message">No posts yet. Share the first update!</p>
              ) : (
                posts.map((post) => {
                  const authorName = post.author?.name || "LIKO Member";
                  return (
                    <article className="post-card" key={post._id}>
                      <div className="post-header">
                        <div className="post-avatar">
                          {authorName.charAt(0).toUpperCase()}
                        </div>
                        <div className="post-user">
                          <strong>{authorName}</strong>
                          <small>
                            {post.author?.username ? `@${post.author.username} · ` : ""}
                            {formatPostDate(post.createdAt)}
                          </small>
                        </div>
                      </div>

                      {post.text && <p className="post-content">{post.text}</p>}
                      {post.media?.length > 0 && (
                        <div className={`post-media media-count-${post.media.length}`}>
                          {post.media.map((media) => (
                            <div className="post-media-item" key={media.url}>
                              {media.mimeType.startsWith("video/") ? (
                                <video src={media.url} controls preload="metadata" />
                              ) : (
                                <img src={media.url} alt={`Media shared by ${authorName}`} loading="lazy" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })
              )}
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

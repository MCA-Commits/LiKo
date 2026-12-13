import { useEffect, useRef, useState } from "react";
import { apiRequest } from "./api.js";

const maxPostMediaFiles = 4;
const maxPostMediaBytes = 10 * 1024 * 1024;
const acceptedMediaTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "video/webm", "video/quicktime"];
const postEmojis = ["😀", "😂", "🥰", "🎉", "💙", "🙌", "🔥", "🎓", "📸"];

function formatPostDate(dateValue) {
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function NewsFeed({ user, standalone = false }) {
  const [posts, setPosts] = useState([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [postsError, setPostsError] = useState("");
  const [postText, setPostText] = useState("");
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [postError, setPostError] = useState("");
  const [isSubmittingPost, setIsSubmittingPost] = useState(false);
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [expandedComments, setExpandedComments] = useState(() => new Set());
  const [commentDrafts, setCommentDrafts] = useState({});
  const [postActionErrors, setPostActionErrors] = useState({});
  const [busyActions, setBusyActions] = useState(() => new Set());
  const [animatingLikes, setAnimatingLikes] = useState(() => new Set());
  const mediaInputRef = useRef(null);
  const textInputRef = useRef(null);
  const previewUrls = useRef(new Set());
  const likeAnimationTimers = useRef(new Map());

  useEffect(() => {
    let cancelled = false;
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
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
      likeAnimationTimers.current.forEach((timer) => window.clearTimeout(timer));
      likeAnimationTimers.current.clear();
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
      const { post } = await apiRequest("/posts", { method: "POST", body: formData });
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

  const setActionBusy = (key, isBusy) => {
    setBusyActions((current) => {
      const next = new Set(current);
      if (isBusy) next.add(key);
      else next.delete(key);
      return next;
    });
  };

  const showLikeAnimation = (postId) => {
    const previousTimer = likeAnimationTimers.current.get(postId);
    if (previousTimer) window.clearTimeout(previousTimer);
    setAnimatingLikes((current) => new Set(current).add(postId));
    const timer = window.setTimeout(() => {
      setAnimatingLikes((current) => {
        const next = new Set(current);
        next.delete(postId);
        return next;
      });
      likeAnimationTimers.current.delete(postId);
    }, 420);
    likeAnimationTimers.current.set(postId, timer);
  };

  const handleToggleLike = async (postId) => {
    const actionKey = `${postId}:like`;
    if (busyActions.has(actionKey)) return;
    showLikeAnimation(postId);
    setActionBusy(actionKey, true);
    setPostActionErrors((current) => ({ ...current, [postId]: "" }));
    try {
      const result = await apiRequest(`/posts/${postId}/like`, { method: "PATCH" });
      setPosts((current) => current.map((post) => post._id === postId
        ? { ...post, likedByMe: result.liked, likeCount: result.likeCount }
        : post));
    } catch (error) {
      setPostActionErrors((current) => ({ ...current, [postId]: error.message || "Could not update your like." }));
    } finally {
      setActionBusy(actionKey, false);
    }
  };

  const handleCommentSubmit = async (postId, event) => {
    event.preventDefault();
    const text = (commentDrafts[postId] || "").trim();
    if (!text) return;
    const actionKey = `${postId}:comment`;
    if (busyActions.has(actionKey)) return;
    setActionBusy(actionKey, true);
    setPostActionErrors((current) => ({ ...current, [postId]: "" }));
    try {
      const { comment, commentCount } = await apiRequest(`/posts/${postId}/comments`, {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      setPosts((current) => current.map((post) => post._id === postId
        ? { ...post, comments: [...(post.comments || []), comment], commentCount }
        : post));
      setCommentDrafts((current) => ({ ...current, [postId]: "" }));
    } catch (error) {
      setPostActionErrors((current) => ({ ...current, [postId]: error.message || "Could not add your comment." }));
    } finally {
      setActionBusy(actionKey, false);
    }
  };

  const handleSharePost = async (post) => {
    const postId = post._id;
    const actionKey = `${postId}:share`;
    if (busyActions.has(actionKey)) return;
    const shareUrl = new URL(window.location.href);
    shareUrl.hash = `post-${postId}`;
    setActionBusy(actionKey, true);
    setPostActionErrors((current) => ({ ...current, [postId]: "" }));
    try {
      if (navigator.share) {
        await navigator.share({
          title: "LIKO community post",
          text: post.text || "Check out this post on LIKO.",
          url: shareUrl.toString(),
        });
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl.toString());
      } else {
        if (window.prompt("Copy this link to share the post:", shareUrl.toString()) === null) return;
      }
      const { shareCount } = await apiRequest(`/posts/${postId}/share`, { method: "POST" });
      setPosts((current) => current.map((item) => item._id === postId ? { ...item, shareCount } : item));
      setPostActionErrors((current) => ({ ...current, [postId]: "Post shared." }));
    } catch (error) {
      if (error.name !== "AbortError") {
        setPostActionErrors((current) => ({ ...current, [postId]: error.message || "Could not share this post." }));
      }
    } finally {
      setActionBusy(actionKey, false);
    }
  };

  return (
    <section className={standalone ? "feed-section newsfeed-page" : "feed-section"} id="feed">
      <div className="section-header">
        <div><h2>Community Feed</h2><p>See what's happening around you.</p></div>
        <div className="feed-header-actions">
          <span className="filter-button">Latest⌄</span>
          <button type="button" className="open-composer-button" onClick={() => setIsComposerOpen(true)}>+ Create post</button>
        </div>
      </div>

      {isComposerOpen && (
        <div className="composer-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeComposer(); }} onKeyDown={(event) => { if (event.key === "Escape") closeComposer(); }}>
          <section className="composer-dialog" role="dialog" aria-modal="true" aria-labelledby="create-post-title">
            <div className="composer-dialog-header">
              <div><h3 id="create-post-title">Create a post</h3><p>Share a moment with your community.</p></div>
              <button type="button" className="composer-close-button" onClick={closeComposer} aria-label="Close post composer">×</button>
            </div>
            <form className="create-post" onSubmit={handleCreatePost}>
              <div className="composer-input-row">
                <div className="user-avatar">{user.name?.charAt(0).toUpperCase() || "L"}</div>
                <textarea ref={textInputRef} autoFocus value={postText} onChange={(event) => setPostText(event.target.value)} maxLength={500} placeholder={`What's happening, ${user.name || "there"}?`} aria-label="Write a post" rows={3} />
              </div>
              {selectedMedia.length > 0 && (
                <div className={`selected-media media-count-${selectedMedia.length}`}>
                  {selectedMedia.map(({ file, previewUrl }) => (
                    <div className="media-preview" key={previewUrl}>
                      {file.type.startsWith("video/") ? <video src={previewUrl} controls preload="metadata" /> : <img src={previewUrl} alt={file.name} />}
                      <button type="button" className="remove-media-button" onClick={() => removeSelectedMedia(previewUrl)} aria-label={`Remove ${file.name}`}>×</button>
                    </div>
                  ))}
                </div>
              )}
              <input ref={mediaInputRef} className="media-input" type="file" accept={acceptedMediaTypes.join(",")} multiple onChange={handleMediaChange} aria-label="Select images or videos" hidden />
              {showEmojiPicker && <div className="emoji-picker" aria-label="Choose an emoji">{postEmojis.map((emoji) => <button type="button" key={emoji} onClick={() => insertEmoji(emoji)} aria-label={`Insert ${emoji}`}>{emoji}</button>)}</div>}
              <div className="composer-footer">
                <div className="post-options">
                  <button type="button" onClick={() => mediaInputRef.current?.click()} disabled={isSubmittingPost}>▧ Add media</button>
                  <button type="button" onClick={() => setShowEmojiPicker((current) => !current)} aria-expanded={showEmojiPicker}>☺ Emoji</button>
                  <span>{selectedMedia.length}/{maxPostMediaFiles} files</span>
                </div>
                <div className="composer-submit"><span>{postText.length}/500</span><button className="post-button" type="submit" disabled={isSubmittingPost}>{isSubmittingPost ? "Posting..." : "Create Post"}</button></div>
              </div>
              {postError && <p className="composer-error" role="alert">{postError}</p>}
            </form>
          </section>
        </div>
      )}

      {isLoadingPosts ? <p className="feed-message">Loading posts...</p> : postsError ? <p className="feed-message feed-error" role="alert">{postsError}</p> : posts.length === 0 ? <p className="feed-message">No posts yet. Share the first update!</p> : posts.map((post) => {
        const authorName = post.author?.name || "LIKO Member";
        return (
          <article className="post-card" id={`post-${post._id}`} key={post._id}>
            <div className="post-header">
              <div className="post-avatar">{authorName.charAt(0).toUpperCase()}</div>
              <div className="post-user"><strong>{authorName}</strong><small>{post.author?.username ? `@${post.author.username} · ` : ""}{formatPostDate(post.createdAt)}</small></div>
            </div>
            {post.text && <p className="post-content">{post.text}</p>}
            {post.media?.length > 0 && (
              <div className={`post-media media-count-${post.media.length}`}>
                {post.media.map((media) => <div className="post-media-item" key={media.url}>{media.mimeType.startsWith("video/") ? <video src={media.url} controls preload="metadata" /> : <img src={media.url} alt={`Media shared by ${authorName}`} loading="lazy" />}</div>)}
              </div>
            )}

            <div className="post-actions" aria-label="Post actions">
              <button
                type="button"
                className={`post-action like-action${post.likedByMe ? " liked" : ""}${animatingLikes.has(post._id) ? " like-animate" : ""}`}
                onClick={() => handleToggleLike(post._id)}
                disabled={busyActions.has(`${post._id}:like`)}
                aria-pressed={Boolean(post.likedByMe)}
                aria-label={`${post.likedByMe ? "Unlike" : "Like"} post, ${post.likeCount || 0} likes`}
              >
                <span className="post-action-icon" aria-hidden="true">♥</span>
                <span>{post.likedByMe ? "Liked" : "Like"}</span>
                <span className="post-action-count">{post.likeCount || 0}</span>
              </button>
              <button
                type="button"
                className={`post-action${expandedComments.has(post._id) ? " active" : ""}`}
                onClick={() => setExpandedComments((current) => {
                  const next = new Set(current);
                  if (next.has(post._id)) next.delete(post._id);
                  else next.add(post._id);
                  return next;
                })}
                aria-expanded={expandedComments.has(post._id)}
              >
                <span className="post-action-icon comment-icon" aria-hidden="true">▱</span>
                <span>Comment</span>
                <span className="post-action-count">{post.commentCount ?? post.comments?.length ?? 0}</span>
              </button>
              <button
                type="button"
                className="post-action"
                onClick={() => handleSharePost(post)}
                disabled={busyActions.has(`${post._id}:share`)}
              >
                <span className="post-action-icon share-icon" aria-hidden="true">↗</span>
                <span>Share</span>
                <span className="post-action-count">{post.shareCount || 0}</span>
              </button>
            </div>

            {postActionErrors[post._id] && (
              <p className={`post-action-feedback${postActionErrors[post._id] === "Post shared." ? " success" : ""}`} role="status">
                {postActionErrors[post._id]}
              </p>
            )}

            {expandedComments.has(post._id) && (
              <section className="post-comments" aria-label={`Comments on ${authorName}'s post`}>
                {post.comments?.length ? (
                  <div className="post-comments-list">
                    {post.comments.map((comment) => (
                      <article className="post-comment" key={comment._id}>
                        <div className="comment-avatar" aria-hidden="true">{comment.author?.name?.charAt(0).toUpperCase() || "L"}</div>
                        <div className="comment-body">
                          <div className="comment-heading">
                            <strong>{comment.author?.name || "LIKO Member"}</strong>
                            {comment.author?.username && <span>@{comment.author.username}</span>}
                            {comment.createdAt && <time>{formatPostDate(comment.createdAt)}</time>}
                          </div>
                          <p>{comment.text}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="no-post-comments">No comments yet. Start the conversation.</p>
                )}
                <form className="post-comment-form" onSubmit={(event) => handleCommentSubmit(post._id, event)}>
                  <input
                    type="text"
                    value={commentDrafts[post._id] || ""}
                    onChange={(event) => setCommentDrafts((current) => ({ ...current, [post._id]: event.target.value }))}
                    placeholder="Write a comment..."
                    maxLength={500}
                    aria-label="Write a comment"
                  />
                  <button type="submit" disabled={busyActions.has(`${post._id}:comment`) || !(commentDrafts[post._id] || "").trim()}>
                    {busyActions.has(`${post._id}:comment`) ? "Sending..." : "Send"}
                  </button>
                </form>
              </section>
            )}
          </article>
        );
      })}
    </section>
  );
}

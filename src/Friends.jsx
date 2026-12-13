import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api.js";
import FriendProfile from "./FriendProfile.jsx";
import "./Friends.css";

const tabs = [["friends", "My friends"], ["requests", "Requests"], ["suggestions", "Suggestions"]];

export default function Friends({ initialTab = "friends" }) {
  const [friends, setFriends] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState(initialTab);
  const [busyId, setBusyId] = useState("");
  const [selectedProfileId, setSelectedProfileId] = useState("");

  const loadFriendsData = useCallback(async () => {
    const [friendResult, requestResult, discoverResult] = await Promise.all([
      apiRequest("/users/friends"),
      apiRequest("/users/friend-requests"),
      apiRequest("/users/discover"),
    ]);
    setFriends(friendResult.friends);
    setIncoming(requestResult.incoming);
    setOutgoing(requestResult.outgoing);
    const requestIds = new Set([
      ...requestResult.incoming.map((request) => String(request.requester?._id)),
      ...requestResult.outgoing.map((request) => String(request.recipient?._id)),
      ...friendResult.friends.map((friend) => String(friend._id)),
    ]);
    setPeople(discoverResult.people.filter((person) => !requestIds.has(String(person._id))));
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiRequest("/users/friends"),
      apiRequest("/users/friend-requests"),
      apiRequest("/users/discover"),
    ])
      .then(([friendResult, requestResult, discoverResult]) => {
        if (cancelled) return;
        setFriends(friendResult.friends);
        setIncoming(requestResult.incoming);
        setOutgoing(requestResult.outgoing);
        const requestIds = new Set([
          ...requestResult.incoming.map((request) => String(request.requester?._id)),
          ...requestResult.outgoing.map((request) => String(request.recipient?._id)),
          ...friendResult.friends.map((friend) => String(friend._id)),
        ]);
        setPeople(discoverResult.people.filter((person) => !requestIds.has(String(person._id))));
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load your friends right now.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const runAction = async (id, action, requestId) => {
    setBusyId(id);
    setMessage("");
    setError("");
    try {
      if (action === "send") await apiRequest(`/users/${id}/friend-request`, { method: "POST", body: JSON.stringify({}) });
      else if (action === "cancel") await apiRequest(`/users/friend-requests/${requestId}`, { method: "DELETE" });
      else await apiRequest(`/users/friend-requests/${requestId}`, { method: "PATCH", body: JSON.stringify({ action }) });
      setMessage(({ send: "Friend request sent.", cancel: "Friend request cancelled.", accept: "Friend request accepted.", decline: "Friend request declined." })[action]);
      await loadFriendsData();
    } catch (requestError) {
      setError(requestError.message || "That action could not be completed.");
    } finally {
      setBusyId("");
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const source = activeTab === "friends" ? friends : activeTab === "suggestions" ? people : [];
    return source.filter((person) => [person.name, person.username, person.department, person.college, ...(person.interests || [])]
      .some((value) => String(value || "").toLowerCase().includes(query)));
  }, [activeTab, friends, people, search]);

  if (selectedProfileId) {
    return <FriendProfile userId={selectedProfileId} onBack={() => setSelectedProfileId("")} />;
  }

  return (
    <section className="friends-page">
      <header className="friends-heading">
        <div><span className="friends-eyebrow">YOUR CAMPUS CIRCLE</span><h1>Friends</h1><p>Build your campus circle, one connection at a time.</p></div>
        <div className="friends-total"><span>♧</span><strong>{friends.length}</strong><small>{friends.length === 1 ? "friend" : "friends"}</small></div>
      </header>

      <div className="friends-tabs" role="tablist" aria-label="Friends sections">
        {tabs.map(([value, label]) => (
          <button type="button" role="tab" aria-selected={activeTab === value} className={activeTab === value ? "active" : ""} key={value} onClick={() => { setActiveTab(value); setSearch(""); }}>
            {label}{value === "requests" && incoming.length > 0 && <span className="friends-tab-count">{incoming.length}</span>}
          </button>
        ))}
      </div>

      {message && <p className="friends-feedback" role="status">{message}</p>}
      {error && <p className="friends-feedback friends-error" role="alert">{error}</p>}

      {activeTab === "requests" ? (
        <div className="requests-layout">
          <section className="request-group">
            <div className="friends-list-heading"><div><h2>Received requests</h2><p>People who want to connect with you</p></div></div>
            {loading ? <div className="friends-message" role="status">Loading requests…</div> : incoming.length ? (
              <div className="friends-grid">{incoming.map((request) => {
                const person = request.requester;
                return <article className="friend-card" key={request._id}>
                  <span className="friend-card-avatar" aria-hidden="true">{person?.name?.charAt(0).toUpperCase() || "?"}</span>
                  <h3>{person?.name || "LIKO student"}</h3><p className="friend-card-username">@{person?.username}</p>
                  <p className="friend-card-details">{[person?.department, person?.year].filter(Boolean).join(" · ")}</p>
                  <button type="button" className="friend-profile-link" onClick={() => setSelectedProfileId(person?._id)}>View profile</button>
                  <div className="request-actions"><button type="button" disabled={busyId === request._id} onClick={() => runAction(request._id, "accept", request._id)}>Accept</button><button type="button" className="decline" disabled={busyId === request._id} onClick={() => runAction(request._id, "decline", request._id)}>Decline</button></div>
                </article>;
              })}</div>
            ) : <div className="friends-message">You have no new friend requests.</div>}
          </section>
          <section className="request-group">
            <div className="friends-list-heading"><div><h2>Sent requests</h2><p>Requests waiting for a response</p></div></div>
            {loading ? <div className="friends-message" role="status">Loading requests…</div> : outgoing.length ? (
              <div className="friends-grid">{outgoing.map((request) => {
                const person = request.recipient;
                return <article className="friend-card friend-card-compact" key={request._id}>
                  <span className="friend-card-avatar" aria-hidden="true">{person?.name?.charAt(0).toUpperCase() || "?"}</span>
                  <h3>{person?.name || "LIKO student"}</h3><p className="friend-card-username">@{person?.username}</p>
                  <p className="friend-card-details">Request sent · {person?.department || "LIKO student"}</p>
                  <button type="button" className="friend-profile-link" onClick={() => setSelectedProfileId(person?._id)}>View profile</button>
                  <button type="button" className="cancel-request" disabled={busyId === request._id} onClick={() => runAction(request._id, "cancel", request._id)}>Cancel request</button>
                </article>;
              })}</div>
            ) : <div className="friends-message">You haven’t sent any requests.</div>}
          </section>
        </div>
      ) : (
        <>
          <div className="friends-list-heading">
            <div><h2>{activeTab === "friends" ? "My friends" : "People you may know"}</h2><p>{activeTab === "friends" ? "Students you’ve connected with" : "Suggestions from your campus community"}</p></div>
            <label className="friends-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" aria-label="Search students" /></label>
          </div>
          {loading ? <div className="friends-message" role="status">Finding students for you…</div> : filtered.length ? (
            <div className="friends-grid">{filtered.map((person) => (
              <article className="friend-card" key={person._id}>
                <span className="friend-card-avatar" aria-hidden="true">{person.name?.charAt(0).toUpperCase() || "?"}</span>
                <h3>{person.name}</h3><p className="friend-card-username">@{person.username}</p>
                <p className="friend-card-details">{[person.department, person.year].filter(Boolean).join(" · ") || person.college}</p>
                <span className="friend-card-match">{person.sharedInterests?.length ? `${person.sharedInterests.length} shared ${person.sharedInterests.length === 1 ? "interest" : "interests"}` : person.sameDepartment ? "Same department" : person.sameCollege ? "Same college" : "LIKO student"}</span>
                <button type="button" className="friend-profile-link" onClick={() => setSelectedProfileId(person._id)}>View profile</button>
                {activeTab === "suggestions" && <button type="button" disabled={busyId === person._id} onClick={() => runAction(person._id, "send")}>{busyId === person._id ? "Sending…" : "Add friend"}<span aria-hidden="true">＋</span></button>}
              </article>
            ))}</div>
          ) : <div className="friends-message">{search ? "No students match your search." : activeTab === "friends" ? "No friends yet. Find students in Suggestions and send a request." : "No new suggestions right now."}{activeTab === "friends" && <button type="button" className="friends-inline-link" onClick={() => setActiveTab("suggestions")}>Explore students →</button>}</div>}
        </>
      )}
    </section>
  );
}

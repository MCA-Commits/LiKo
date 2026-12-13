import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api.js";
import "./Friends.css";

export default function Friends({ onDiscover }) {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiRequest("/users/discover")
      .then(({ people: suggestions }) => {
        if (!cancelled) setPeople(suggestions);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load people right now.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const filteredPeople = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return people;
    return people.filter((person) => [person.name, person.username, person.department, person.college, ...(person.interests || [])]
      .some((value) => String(value || "").toLowerCase().includes(query)));
  }, [people, search]);

  return (
    <section className="friends-page">
      <header className="friends-heading">
        <div>
          <span className="friends-eyebrow">YOUR CAMPUS CIRCLE</span>
          <h1>Friends</h1>
          <p>Find classmates to share campus life with.</p>
        </div>
        <div className="friends-total"><span>♧</span><strong>{filteredPeople.length}</strong><small>students to discover</small></div>
      </header>

      <section className="friends-empty-card">
        <div className="friends-empty-icon" aria-hidden="true">♥</div>
        <div>
          <h2>Your circle starts here</h2>
          <p>Browse students from your campus and find people you’d like to know. Friend connections aren’t available yet.</p>
        </div>
        <button type="button" onClick={onDiscover}>Discover people <span aria-hidden="true">→</span></button>
      </section>

      <div className="friends-list-heading">
        <div>
          <h2>People you may know</h2>
          <p>Suggestions from your campus community</p>
        </div>
        <label className="friends-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" aria-label="Search suggested students" />
        </label>
      </div>

      {loading ? (
        <div className="friends-message" role="status">Finding students for you…</div>
      ) : error ? (
        <div className="friends-message friends-error" role="alert">{error}</div>
      ) : filteredPeople.length ? (
        <div className="friends-grid">
          {filteredPeople.map((person) => (
            <article className="friend-card" key={person._id}>
              <span className="friend-card-avatar" aria-hidden="true">{person.name?.charAt(0).toUpperCase() || "?"}</span>
              <h3>{person.name}</h3>
              <p className="friend-card-username">@{person.username}</p>
              <p className="friend-card-details">{[person.department, person.year].filter(Boolean).join(" · ") || person.college}</p>
              <span className="friend-card-match">{person.sharedInterests.length ? `${person.sharedInterests.length} shared ${person.sharedInterests.length === 1 ? "interest" : "interests"}` : person.sameDepartment ? "Same department" : person.sameCollege ? "Same college" : "LIKO student"}</span>
              <button type="button" onClick={onDiscover}>Explore people <span aria-hidden="true">→</span></button>
            </article>
          ))}
        </div>
      ) : (
        <div className="friends-message">{people.length ? "No students match your search. Try another name or department." : "No suggestions are available yet. Check back when more students join LIKO."}</div>
      )}
    </section>
  );
}

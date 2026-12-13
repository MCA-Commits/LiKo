import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api.js";
import "./DiscoverPeople.css";

const filters = [
  ["all", "Everyone"],
  ["interests", "Shared interests"],
  ["department", "My department"],
];

export default function DiscoverPeople() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    apiRequest("/users/discover")
      .then(({ people: discoveredPeople }) => {
        if (!cancelled) setPeople(discoveredPeople);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load students.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const filteredPeople = useMemo(() => {
    const query = search.trim().toLowerCase();
    return people.filter((person) => {
      const matchesSearch = !query || [person.name, person.username, person.department, person.college, ...(person.interests || [])]
        .some((value) => String(value || "").toLowerCase().includes(query));
      const matchesFilter = filter === "all"
        || (filter === "interests" && person.sharedInterests.length > 0)
        || (filter === "department" && person.sameDepartment);
      return matchesSearch && matchesFilter;
    });
  }, [people, search, filter]);

  return (
    <section className="people-page">
      <header className="people-heading">
        <div>
          <span className="people-eyebrow">YOUR CAMPUS COMMUNITY</span>
          <h2>Find people who get you.</h2>
          <p>Meet students with shared interests, classes, and campus life.</p>
        </div>
        <span className="people-count">{filteredPeople.length} {filteredPeople.length === 1 ? "student" : "students"}</span>
      </header>

      <div className="people-controls">
        <label className="people-search">
          <span aria-hidden="true">⌕</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search names, departments, or interests" aria-label="Search students" />
        </label>
        <div className="people-filters" aria-label="Filter students">
          {filters.map(([value, label]) => (
            <button type="button" key={value} className={filter === value ? "selected" : ""} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="people-empty" role="status">Finding people for you…</div>
      ) : error ? (
        <div className="people-empty people-error" role="alert">{error}</div>
      ) : filteredPeople.length ? (
        <div className="people-grid">
          {filteredPeople.map((person) => (
            <article className="person-card" key={person._id}>
              <div className="person-card-top">
                <span className="person-avatar" aria-hidden="true">{person.name?.charAt(0).toUpperCase() || "?"}</span>
                <span className="person-match">{person.sharedInterests.length ? `${person.sharedInterests.length} interests in common` : person.sameDepartment ? "Same department" : person.sameCollege ? "Same college" : person.sameYear ? "Same year" : "LIKO student"}</span>
              </div>
              <h3>{person.name}</h3>
              <p className="person-username">@{person.username}</p>
              <p className="person-details">{[person.department, person.year].filter(Boolean).join(" · ")}</p>
              {person.college && <p className="person-college">{person.college}</p>}
              {person.bio && <p className="person-bio">{person.bio}</p>}
              {person.sharedInterests.length > 0 ? (
                <div className="person-interests"><strong>In common</strong><div>{person.sharedInterests.map((interest) => <span key={interest}>{interest}</span>)}</div></div>
              ) : <p className="person-no-interests">You may share a campus, class, or year.</p>}
            </article>
          ))}
        </div>
      ) : (
        <div className="people-empty">{people.length ? "No students match those filters. Try another search." : "No discoverable students yet. Invite classmates to join LIKO!"}</div>
      )}
    </section>
  );
}

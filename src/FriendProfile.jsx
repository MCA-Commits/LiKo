import { useEffect, useState } from "react";
import { apiRequest } from "./api.js";
import "./FriendProfile.css";

const socialLabels = [["github", "GitHub"], ["instagram", "Instagram"], ["linkedin", "LinkedIn"]];

function safeExternalUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export default function FriendProfile({ userId, onBack }) {
  const [person, setPerson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    apiRequest(`/users/${userId}/profile`)
      .then(({ person: profile }) => {
        if (!cancelled) setPerson(profile);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Could not load this profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [userId]);

  if (loading) return <section className="friend-profile-state" role="status">Loading student profile…</section>;
  if (error || !person) return <section className="friend-profile-state friend-profile-error" role="alert"><p>{error || "This profile is unavailable."}</p><button type="button" onClick={onBack}>Back to friends</button></section>;

  const socials = socialLabels.map(([key, label]) => ({ label, href: safeExternalUrl(person[key]) })).filter((item) => item.href);
  const details = [person.department, person.year, person.college].filter(Boolean);

  return (
    <main className="friend-profile-page">
      <button className="friend-profile-back" type="button" onClick={onBack}><span aria-hidden="true">←</span> Back to friends</button>
      <section className="friend-profile-hero">
        <div className="friend-profile-avatar" aria-hidden="true">{person.name?.charAt(0).toUpperCase() || "?"}</div>
        <div className="friend-profile-identity">
          <span className="friend-profile-label">LIKO STUDENT</span>
          <h1>{person.name}</h1>
          <p className="friend-profile-username">@{person.username}</p>
          {details.length > 0 && <p className="friend-profile-meta">{details.join(" · ")}</p>}
        </div>
        <div className="friend-profile-campus-mark" aria-hidden="true">LIKO<span>.</span></div>
      </section>

      <div className="friend-profile-grid">
        <section className="friend-profile-card friend-profile-about">
          <span className="friend-profile-eyebrow">ABOUT</span>
          <h2>A little about {person.name?.split(" ")[0] || "them"}</h2>
          <p>{person.bio || "This student hasn’t added a bio yet."}</p>
          {person.location && <div className="friend-profile-detail"><span aria-hidden="true">⌖</span><div><small>Based in</small><strong>{person.location}</strong></div></div>}
        </section>

        <section className="friend-profile-card">
          <span className="friend-profile-eyebrow">CAMPUS DETAILS</span>
          <h2>Student details</h2>
          <dl className="friend-profile-facts">
            {[["Department", person.department], ["Year", person.year], ["College", person.college]].filter(([, value]) => value).map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </section>

        <section className="friend-profile-card friend-profile-interests-card">
          <span className="friend-profile-eyebrow">WHAT THEY’RE INTO</span>
          <h2>Interests</h2>
          {person.interests?.length ? <div className="friend-profile-interests">{person.interests.map((interest) => <span key={interest}>{interest}</span>)}</div> : <p className="friend-profile-muted">No interests added yet.</p>}
        </section>

        {socials.length > 0 && <section className="friend-profile-card">
          <span className="friend-profile-eyebrow">AROUND THE WEB</span>
          <h2>Social links</h2>
          <div className="friend-profile-socials">{socials.map(({ label, href }) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}<span aria-hidden="true">↗</span></a>)}</div>
        </section>}
      </div>
    </main>
  );
}

import { useEffect, useState, useRef } from "react";
import "./Profile.css";
import About from "./about.jsx";
import DiscoverPeople from "./DiscoverPeople.jsx";
import { apiRequest } from "./api.js";
import likoLogo from "./assets/liko-logo.png";

const profileFromUser = (user) => ({
	name: user.name || "",
	username: user.username || "",
	email: user.email || "",
	department: user.department || "",
	year: user.year || "",
	college: user.college || "",
	memberId: user._id ? `LIKO-${user._id.slice(-8).toUpperCase()}` : "LIKO-MEMBER",
	bio: user.bio || "",
	dob: user.dob || "",
	gender: user.gender || "Prefer not to say",
	location: user.location || "",
	github: user.github || "",
	instagram: user.instagram || "",
	linkedin: user.linkedin || "",
	interests: user.interests || [],
	discoverable: user.discoverable !== false,
	friends: 0,
	communities: 0,
	events: 0,
	studyGroups: 0,
});

const collegeEvents = [
	{ id: 1, title: "AI & Innovation Hackathon", category: "Technology", month: "JAN", day: "18", date: "January 18, 2027", time: "9:00 AM", venue: "Innovation Lab", icon: "⌘", color: "#5578df" },
	{ id: 2, title: "Kaleido Cultural Fest", category: "Cultural", month: "JAN", day: "24", date: "January 24, 2027", time: "10:00 AM", venue: "Main Auditorium", icon: "✦", color: "#ae69cf" },
	{ id: 3, title: "Intercollege Sports Meet", category: "Sports", month: "FEB", day: "02", date: "February 2, 2027", time: "8:30 AM", venue: "College Stadium", icon: "⚽", color: "#43a77a" },
	{ id: 4, title: "Open Mic & Acoustic Evening", category: "Music", month: "FEB", day: "06", date: "February 6, 2027", time: "5:30 PM", venue: "Student Plaza", icon: "♫", color: "#e08b52" },
	{ id: 5, title: "Alumni Career Mixer", category: "Career", month: "FEB", day: "12", date: "February 12, 2027", time: "2:00 PM", venue: "Seminar Hall A", icon: "↗", color: "#398fa6" },
	{ id: 6, title: "Campus Photography Walk", category: "Community", month: "FEB", day: "17", date: "February 17, 2027", time: "4:00 PM", venue: "Meet at the Library", icon: "◎", color: "#cb6486" },
	{ id: 7, title: "Build a Bot Workshop", category: "Workshop", month: "FEB", day: "24", date: "February 24, 2027", time: "10:00 AM", venue: "Robotics Lab", icon: "⚙", color: "#5578df" },
	{ id: 8, title: "Student Startup Pitch Day", category: "Entrepreneurship", month: "MAR", day: "05", date: "March 5, 2027", time: "1:00 PM", venue: "Innovation Centre", icon: "↗", color: "#e08b52" },
	{ id: 9, title: "Spring Music Night", category: "Music", month: "MAR", day: "12", date: "March 12, 2027", time: "6:00 PM", venue: "Open-Air Theatre", icon: "♫", color: "#ae69cf" },
	{ id: 10, title: "Green Campus Volunteer Day", category: "Community", month: "MAR", day: "20", date: "March 20, 2027", time: "9:00 AM", venue: "North Campus Gate", icon: "♥", color: "#43a77a" },
];

const collegeCommunities = [
	{ id: "code-coffee", name: "Code & Coffee Club", category: "Technology", icon: "⌘", color: "#5578df", description: "Build projects, solve coding challenges, and learn together over coffee.", members: [{ name: "Aarav Kumar", department: "Computer Science", year: "3rd Year" }, { name: "Meera S", department: "Information Technology", year: "2nd Year" }, { name: "Kavin Raj", department: "Computer Science", year: "4th Year" }] },
	{ id: "campus-creators", name: "Campus Creators", category: "Creative", icon: "✦", color: "#ae69cf", description: "A friendly space for design, writing, video, and creative ideas.", members: [{ name: "Ishita R", department: "Fashion Technology", year: "2nd Year" }, { name: "Nithin Paul", department: "Media Studies", year: "3rd Year" }, { name: "Diya Mohan", department: "Computer Applications", year: "1st Year" }] },
	{ id: "football-crew", name: "Weekend Football Crew", category: "Sports", icon: "⚽", color: "#43a77a", description: "Find teammates, organize friendly matches, and enjoy the game.", members: [{ name: "Rohan V", department: "Mechanical Engineering", year: "3rd Year" }, { name: "Sanjay K", department: "Civil Engineering", year: "2nd Year" }, { name: "Arjun N", department: "Electrical Engineering", year: "4th Year" }] },
	{ id: "eco-warriors", name: "Eco Warriors", category: "Community", icon: "♧", color: "#43a77a", description: "Small campus actions for a cleaner, greener community.", members: [{ name: "Ananya P", department: "Biotechnology", year: "2nd Year" }, { name: "Vishal M", department: "Chemical Engineering", year: "3rd Year" }, { name: "Sara John", department: "Food Technology", year: "1st Year" }] },
	{ id: "music-room", name: "The Music Room", category: "Music", icon: "♫", color: "#e08b52", description: "Jam, share playlists, and meet musicians from across campus.", members: [{ name: "Aditi Rao", department: "Computer Science", year: "2nd Year" }, { name: "Joel Thomas", department: "Electronics", year: "3rd Year" }, { name: "Pranav S", department: "Mechanical Engineering", year: "1st Year" }] },
	{ id: "startup-circle", name: "Student Startup Circle", category: "Career", icon: "↗", color: "#398fa6", description: "Share early ideas, find collaborators, and learn about startups.", members: [{ name: "Rahul Dev", department: "Management Studies", year: "2nd Year" }, { name: "Keerthi B", department: "Information Technology", year: "3rd Year" }, { name: "Naveen Kumar", department: "Computer Science", year: "4th Year" }] },
	{ id: "book-chai", name: "Books & Chai", category: "Reading", icon: "▤", color: "#cb6486", description: "Trade book recommendations and find your next great read.", members: [{ name: "Maya S", department: "English", year: "2nd Year" }, { name: "Adarsh P", department: "Civil Engineering", year: "1st Year" }, { name: "Lavanya R", department: "Computer Applications", year: "3rd Year" }] },
	{ id: "photo-walk", name: "Lens & Light", category: "Photography", icon: "◎", color: "#cb6486", description: "Go on photo walks and capture everyday campus moments.", members: [{ name: "Harini G", department: "Textile Technology", year: "2nd Year" }, { name: "Akash D", department: "Computer Science", year: "3rd Year" }, { name: "Sanjana P", department: "Information Technology", year: "1st Year" }] },
	{ id: "board-games", name: "Board Game Society", category: "Games", icon: "◇", color: "#ae69cf", description: "Find a table for chess, strategy games, and relaxed game nights.", members: [{ name: "Dev M", department: "Automobile Engineering", year: "2nd Year" }, { name: "Riya S", department: "Biotechnology", year: "3rd Year" }, { name: "Manoj K", department: "Computer Science", year: "1st Year" }] },
	{ id: "women-in-tech", name: "Women in Tech", category: "Technology", icon: "✧", color: "#5578df", description: "Connect, mentor, and celebrate women building technology.", members: [{ name: "Pooja N", department: "Information Technology", year: "3rd Year" }, { name: "Sneha R", department: "Computer Science", year: "2nd Year" }, { name: "Divya K", department: "Artificial Intelligence", year: "4th Year" }] },
];

function readDarkTheme(userId) {
	try {
		return localStorage.getItem(`liko-dark-theme-${userId}`) === "true";
	} catch {
		return false;
	}
}

function Profile({ user, onUserUpdated, onLogout, onThemeChange = () => {}, embedded = false, initialTab = "profile" }) {
	const [profile, setProfile] = useState(() => profileFromUser(user));
	const [editOpen, setEditOpen] = useState(false);
	const [activeTab, setActiveTab] = useState(initialTab);
	const [interestedEvents, setInterestedEvents] = useState([]);
	const [joinedCommunities, setJoinedCommunities] = useState([]);
	const [expandedCommunity, setExpandedCommunity] = useState(null);
	const [communityJoinTarget, setCommunityJoinTarget] = useState(null);
	const [communityJoinForm, setCommunityJoinForm] = useState({ name: "", department: "", year: "", course: "", age: "", reason: "" });
	const [communityJoinError, setCommunityJoinError] = useState("");
	const [isSubmittingCommunityJoin, setIsSubmittingCommunityJoin] = useState(false);
	const [image, setImage] = useState(null);
	const [newInterest, setNewInterest] = useState("");
	const [message, setMessage] = useState("");
	const [privacy, setPrivacy] = useState(user.discoverable !== false);
	const [notifications, setNotifications] = useState(true);
	const [showPassword, setShowPassword] = useState(false);
	const [saving, setSaving] = useState(false);
	const [darkTheme, setDarkTheme] = useState(() => readDarkTheme(user._id || user.username));

	const fileRef = useRef(null);

	useEffect(() => {
		let cancelled = false;
		apiRequest("/communities/memberships")
			.then(({ memberships }) => {
				if (!cancelled) {
					setJoinedCommunities((current) => [...new Set([...current, ...memberships.map((membership) => membership.communityId)])]);
				}
			})
			.catch((error) => {
				if (!cancelled) setMessage(error.message || "Could not load your communities.");
			});
		return () => { cancelled = true; };
	}, [user._id]);

	const openDiscover = () => {
		setActiveTab("discover");
	};

	const handlePrivacyChange = async (enabled) => {
		setPrivacy(enabled);
		try {
			const { user: updatedUser } = await apiRequest("/users/me", {
				method: "PUT",
				body: JSON.stringify({ discoverable: enabled }),
			});
			onUserUpdated(updatedUser);
			setMessage(enabled ? "Your profile is discoverable." : "Your profile is hidden from discovery.");
		} catch (error) {
			setPrivacy(!enabled);
			setMessage(error.message || "Could not update your privacy setting.");
		}
	};

	const updateField = (field, value) => {
		setProfile(prev => ({ ...prev, [field]: value }));
	};

	const saveInterests = async (interests) => {
		const previousInterests = profile.interests;
		updateField("interests", interests);
		try {
			const { user: updatedUser } = await apiRequest("/users/me", {
				method: "PUT",
				body: JSON.stringify({ interests }),
			});
			setProfile((current) => ({ ...current, interests: updatedUser.interests || interests }));
			onUserUpdated(updatedUser);
			setMessage("Interests saved. Your matches are up to date.");
		} catch (error) {
			setProfile((current) => ({ ...current, interests: previousInterests }));
			setMessage(error.message || "Could not save your interests.");
		}
	};

	const addInterest = (interest) => {
		const value = interest.trim();
		if (!value) return;

		if (profile.interests.some(i => i.toLowerCase() === value.toLowerCase())) {
			setMessage("Interest already added!");
			return;
		}

		void saveInterests([...profile.interests, value]);
		setNewInterest("");
	};

	const removeInterest = (interest) => {
		void saveInterests(profile.interests.filter(item => item !== interest));
	};

	const toggleEventInterest = (eventId) => {
		setInterestedEvents((current) => current.includes(eventId)
			? current.filter((id) => id !== eventId)
			: [...current, eventId]);
	};

	const openCommunityJoinForm = (community) => {
		setCommunityJoinTarget(community);
		setCommunityJoinForm({
			name: profile.name,
			department: profile.department,
			year: profile.year,
			course: "",
			age: "",
			reason: "",
		});
		setCommunityJoinError("");
	};

	const submitCommunityJoin = async (event) => {
		event.preventDefault();
		if (!communityJoinTarget) return;
		const reasonLines = communityJoinForm.reason.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
		if (reasonLines.length < 2 || reasonLines.length > 3) {
			setCommunityJoinError("Please explain why you want to join in 2 or 3 lines.");
			return;
		}

		setIsSubmittingCommunityJoin(true);
		setCommunityJoinError("");
		try {
			await apiRequest(`/communities/${communityJoinTarget.id}/join`, {
				method: "POST",
				body: JSON.stringify({
					communityName: communityJoinTarget.name,
					...communityJoinForm,
					age: Number(communityJoinForm.age),
				}),
			});
			setJoinedCommunities((current) => current.includes(communityJoinTarget.id) ? current : [...current, communityJoinTarget.id]);
			setMessage(`You joined ${communityJoinTarget.name}.`);
			setCommunityJoinTarget(null);
		} catch (error) {
			setCommunityJoinError(error.message || "Could not join this community. Please try again.");
		} finally {
			setIsSubmittingCommunityJoin(false);
		}
	};

	const updateDarkTheme = (enabled) => {
		setDarkTheme(enabled);
		onThemeChange(enabled);
		try {
			localStorage.setItem(`liko-dark-theme-${user._id || user.username}`, String(enabled));
		} catch {
			setMessage("Your theme preference could not be saved in this browser.");
		}
	};

	const handleImage = (e) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!file.type.startsWith("image/")) {
			setMessage("Please select a valid image.");
			return;
		}

		if (file.size > 5 * 1024 * 1024) {
			setMessage("Image must be smaller than 5 MB.");
			return;
		}

		const reader = new FileReader();
		reader.onload = () => setImage(reader.result);
		reader.readAsDataURL(file);
	};

	const saveProfile = async (e) => {
		e.preventDefault();

		if (!profile.name.trim() || !profile.department.trim()) {
			setMessage("Name and department are required.");
			return;
		}

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
			setMessage("Please enter a valid email address.");
			return;
		}

		setSaving(true);
		try {
			const { user: updatedUser } = await apiRequest("/users/me", {
				method: "PUT",
				body: JSON.stringify(profile),
			});
			setProfile(profileFromUser(updatedUser));
			onUserUpdated(updatedUser);
			setEditOpen(false);
			setMessage("Profile updated successfully!");
			setTimeout(() => setMessage(""), 3000);
		} catch (error) {
			setMessage(error.message || "Unable to update your profile.");
		} finally {
			setSaving(false);
		}
	};

	const logout = () => {
		if (window.confirm("Are you sure you want to logout?")) {
			onLogout();
		}
	};

	return (
		<div className={`liko-profile${darkTheme ? " dark-theme" : ""}${embedded ? " embedded-profile" : ""}`}>

			{!embedded && <>
			{/* Sidebar */}
			<aside className="profile-sidebar">
				<div className="brand">
					<img src={likoLogo} alt="" className="brand-logo" />
					<span>LIKO<span className="brand-dot">.</span></span>
				</div>

				<p className="sidebar-label">MENU</p>

				<button
					className={activeTab === "profile" ? "nav-item active" : "nav-item"}
					onClick={() => setActiveTab("profile")}
				>
					<span>⌂</span> My Profile
				</button>

				<button
					className={activeTab === "discover" ? "nav-item active" : "nav-item"}
					onClick={openDiscover}
				>
					<span>♧</span> Discover People
				</button>

				<button
					className={activeTab === "communities" ? "nav-item active" : "nav-item"}
					onClick={() => setActiveTab("communities")}
				>
					<span>◎</span> Communities
				</button>

				<button
					className={activeTab === "events" ? "nav-item active" : "nav-item"}
					onClick={() => setActiveTab("events")}
				>
					<span>▦</span> Events
				</button>
				<button
					className={activeTab === "about" ? "nav-item active" : "nav-item"}
					onClick={() => setActiveTab("about")}
				>
					<span>ⓘ</span> About LIKO
				</button>

				<div className="sidebar-bottom">
					<p className="sidebar-label">ACCOUNT</p>
					<button
						className="nav-item"
						onClick={() => setActiveTab("settings")}
					>
						<span>⚙</span> Settings
					</button>

					<div className="sidebar-user">
						<Avatar image={image} name={profile.name} />
						<div>
							<strong>{profile.name}</strong>
							<small>{profile.department} Student</small>
						</div>
					</div>
				</div>
			</aside>
			</>}

			{/* Main Content */}
			<main className="profile-main">

				{!embedded && <>
				<header className="topbar">
					<div>
						<p className="breadcrumb">Home / {activeTab === "profile" ? "My Profile" : activeTab === "about" ? "About LIKO" : activeTab === "events" ? "Events" : activeTab === "communities" ? "Communities" : "Settings"}</p>
						<h2>{{ profile: "My Profile", discover: "Discover People", about: "About LIKO", events: "Campus Events", communities: "Campus Communities", settings: "Account Settings" }[activeTab]}</h2>
					</div>

					<div className="topbar-right">
						<span className="online-status"><i /> Online</span>
						<button className="notification-btn" onClick={() => alert("You're all caught up!")}>♧</button>
					</div>
				</header>
				</>}

				{message && <div className="success-message">{message}</div>}

				{activeTab === "profile" ? (
					<>
						{/* Profile Hero */}
						<section className="profile-hero">
							<div className="hero-decoration" />
							<div className="hero-content">
								<div className="hero-avatar-wrapper">
									<Avatar large image={image} name={profile.name} />
									<button
										className="avatar-edit"
										onClick={() => fileRef.current.click()}
										title="Upload profile picture"
									>
										✎
									</button>
									<input
										ref={fileRef}
										type="file"
										accept="image/*"
										hidden
										onChange={handleImage}
									/>
								</div>

								<div className="hero-details">
									<span className="member-badge">✦ LIKO MEMBER</span>
									<h1>{profile.name}</h1>
									<p className="username">@{profile.username}</p>
									<p className="hero-college">
										{profile.department} · {profile.year} · {profile.college}
									</p>
									<p className="member-id">ID: {profile.memberId}</p>
								</div>

								<button
									className="primary-btn hero-edit"
									onClick={() => setEditOpen(true)}
								>
									✎ Edit Profile
								</button>
							</div>
						</section>

						{/* Profile Layout */}
						<div className="profile-grid">

							<div className="profile-left">

								{/* About */}
								<section className="content-card">
									<div className="section-heading">
										<div>
											<span className="section-icon green-icon">✦</span>
											<h3>About Me</h3>
										</div>
										<button className="text-btn" onClick={() => setEditOpen(true)}>Edit</button>
									</div>

									<p className="bio-text">{profile.bio || "Tell everyone a little about yourself!"}</p>

									<div className="interest-heading">
										<strong>My Interests</strong>
										<span>{profile.interests.length} interests</span>
									</div>

									<div className="interest-list">
										{profile.interests.map(interest => (
											<span className="interest-chip" key={interest}>
												{interest}
												<button onClick={() => removeInterest(interest)} aria-label={`Remove ${interest}`}>×</button>
											</span>
										))}
									</div>

									<div className="add-interest">
										<input
											value={newInterest}
											onChange={e => setNewInterest(e.target.value)}
											onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addInterest(newInterest))}
											placeholder="Add a new interest..."
										/>
										<button onClick={() => addInterest(newInterest)}>+ Add</button>
									</div>
								</section>

								{/* Personal Information */}
								<section className="content-card">
									<div className="section-heading">
										<div>
											<span className="section-icon blue-icon">♙</span>
											<h3>Personal Information</h3>
										</div>
										<button className="text-btn" onClick={() => setEditOpen(true)}>Edit</button>
									</div>

									<div className="info-grid">
										<Info label="Full Name" value={profile.name} />
										<Info label="Email Address" value={profile.email} />
										<Info label="Department" value={profile.department} />
										<Info label="Year of Study" value={profile.year} />
										<Info label="College" value={profile.college} />
										<Info label="Date of Birth" value={profile.dob || "Not provided"} />
										<Info label="Gender" value={profile.gender} />
										<Info label="Location" value={profile.location || "Not provided"} />
									</div>
								</section>

								{/* Social Links */}
								<section className="content-card">
									<div className="section-heading">
										<div>
											<span className="section-icon green-icon">↗</span>
											<h3>Social Connections</h3>
										</div>
									</div>

									<div className="social-list">
										<Social name="GitHub" url={profile.github} icon="⌘" />
										<Social name="Instagram" url={profile.instagram} icon="◎" />
										<Social name="LinkedIn" url={profile.linkedin} icon="in" />
									</div>
								</section>

							</div>

							<div className="profile-right">

								{/* Find People */}
								<section className="discover-card">
									<div className="discover-top">
										<span>✦ YOUR COMMUNITY</span>
										<span className="discover-icon">♧</span>
									</div>
									<h2>Find Your People.</h2>
									<p>Connect with students who share your passions, interests and goals.</p>

									<div className="common-interest">
										<strong>{profile.interests.length}</strong>
										<div>
											<b>Your interests</b>
											<small>Ways to connect with others</small>
										</div>
									</div>

									<div className="discover-tags">
										{profile.interests.slice(0, 5).map(item => (
											<span key={item}>{item}</span>
										))}
									</div>

									<button
										className="discover-btn"
						onClick={openDiscover}
									>
										Discover Students <span>→</span>
									</button>
								</section>

								{/* Activity */}
								<section className="content-card activity-card">
									<div className="section-heading">
										<div>
											<span className="section-icon blue-icon">▥</span>
											<h3>Activity Overview</h3>
										</div>
									</div>

									<div className="stats-grid">
										<Stat value={profile.friends} label="Total Friends" icon="♧" />
										<Stat value={profile.communities} label="Communities" icon="◎" />
										<Stat value={profile.events} label="Events Attended" icon="▦" />
										<Stat value={profile.studyGroups} label="Study Groups" icon="⌘" />
									</div>
								</section>

								{/* Member Card */}
								<section className="member-card">
									<span>LIKO COMMUNITY</span>
									<h3>Better Together.</h3>
									<p>Find your people. Share your interests. Build friendships.</p>
									<div className="member-card-bottom">
										<strong>LIKO.</strong>
										<small>{profile.memberId}</small>
									</div>
								</section>

							</div>
						</div>

					</>
				) : activeTab === "discover" ? (
					<DiscoverPeople />
				) : activeTab === "communities" ? (
					<section className="communities-page">
						<div className="communities-heading">
							<div>
								<span className="communities-eyebrow">FIND YOUR PEOPLE</span>
								<h2>Communities for campus life.</h2>
								<p>Join a group, meet students with shared interests, and take part.</p>
							</div>
							<span className="communities-count">{collegeCommunities.length} communities</span>
						</div>
						<div className="communities-grid">
							{collegeCommunities.map((community) => {
								const isMember = joinedCommunities.includes(community.id);
								const members = isMember
									? [...community.members, { name: profile.name, department: profile.department, year: profile.year, isYou: true }]
									: community.members;
								const isExpanded = expandedCommunity === community.id;

								return (
									<article className="community-card" key={community.id}>
										<div className="community-card-heading">
											<span className="community-icon" style={{ "--community-color": community.color }}>{community.icon}</span>
											<span className="community-category">{community.category}</span>
										</div>
										<h3>{community.name}</h3>
										<p className="community-description">{community.description}</p>
										<p className="community-member-count">♧ {members.length} members</p>
										<div className="community-card-actions">
											<button
											type="button"
												className={isMember ? "community-join joined" : "community-join"}
												aria-pressed={isMember}
											disabled={isMember}
											onClick={() => openCommunityJoinForm(community)}
											>
												{isMember ? "Joined ✓" : "Join community"}
											</button>
											<button
												type="button"
												className="community-members-toggle"
												aria-expanded={isExpanded}
												onClick={() => setExpandedCommunity(isExpanded ? null : community.id)}
											>
												{isExpanded ? "Hide people" : "View people"}
											</button>
										</div>
										{isExpanded && (
											<div className="community-members-list">
												<strong>People in this community</strong>
												{members.map((member) => (
													<div className="community-member" key={`${community.id}-${member.name}`}>
														<span className="community-member-avatar">{member.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>
														<span><b>{member.name}</b><small>{member.department} · {member.year}</small></span>
														{member.isYou && <em>You</em>}
													</div>
												))}
											</div>
										)}
									</article>
								);
							})}
						</div>
					</section>
				) : activeTab === "events" ? (
					<section className="events-page">
						<div className="events-heading">
							<div>
								<span className="events-eyebrow">CAMPUS CALENDAR</span>
								<h2>Find your next thing.</h2>
								<p>Meet people, try something new, and make campus memories.</p>
							</div>
							<span className="events-count">{collegeEvents.length} events</span>
						</div>
						<div className="events-grid">
							{collegeEvents.map((event) => {
								const isInterested = interestedEvents.includes(event.id);
								return (
									<article className="event-card" key={event.id}>
										<div className="event-card-top">
											<span className="event-icon" style={{ "--event-color": event.color }}>{event.icon}</span>
											<span className="event-category">{event.category}</span>
											<time className="event-date">
												<span>{event.month}</span><strong>{event.day}</strong>
											</time>
										</div>
										<h3>{event.title}</h3>
										<p className="event-detail"><span>◷</span>{event.date} · {event.time}</p>
										<p className="event-detail"><span>⌖</span>{event.venue}</p>
										<button className={isInterested ? "event-interest interested" : "event-interest"} onClick={() => toggleEventInterest(event.id)}>
											{isInterested ? "Interested ✓" : "I'm interested"}
										</button>
									</article>
								);
							})}
						</div>
					</section>
				) : activeTab === "settings" ? (
					<section className="content-card settings-card">
						<h3>Account Preferences</h3>
						<p>Manage your LIKO account and personal preferences.</p>

						<Setting
							title="Privacy Settings"
							description="Allow other students to discover your profile."
							checked={privacy}
							onChange={handlePrivacyChange}
						/>

						<Setting
							title="Notifications"
							description="Receive updates about friends, communities and events."
							checked={notifications}
							onChange={setNotifications}
						/>

						<Setting
							title="Dark Theme"
							description="Use darker colors throughout LIKO to reduce screen brightness."
							checked={darkTheme}
							onChange={updateDarkTheme}
						/>

						<div className="setting-row">
							<div>
								<strong>Change Password</strong>
								<p>Update your account password.</p>
							</div>
							<button className="secondary-btn" onClick={() => setShowPassword(!showPassword)}>
								{showPassword ? "Close" : "Change"}
							</button>
						</div>

						{showPassword && (
							<div className="password-box">
								<input type="password" placeholder="Current password" />
								<input type="password" placeholder="New password" />
								<input type="password" placeholder="Confirm new password" />
								<button className="primary-btn" onClick={() => alert("Password change is a UI demonstration.")}>Update Password</button>
							</div>
						)}

						<div className="setting-row logout-row">
							<div>
								<strong>Logout</strong>
								<p>Sign out from your LIKO account.</p>
							</div>
							<button className="logout-btn" onClick={logout}>Logout ↗</button>
						</div>
					</section>
				) : (
					<About />
				)}
			</main>

			{/* Edit Profile Modal */}
			{editOpen && (
				<div className="modal-overlay" onClick={() => setEditOpen(false)}>
					<form className="edit-modal" onClick={e => e.stopPropagation()} onSubmit={saveProfile}>
						<div className="modal-header">
							<div>
								<span>PERSONALISE YOUR SPACE</span>
								<h2>Edit Profile</h2>
							</div>
							<button type="button" className="close-btn" onClick={() => setEditOpen(false)}>×</button>
						</div>

						<div className="modal-avatar">
							<Avatar image={image} name={profile.name} />
							<button type="button" onClick={() => fileRef.current.click()}>Change Photo</button>
						</div>

						<div className="form-grid">
							<FormField label="Full Name">
								<input required value={profile.name} onChange={e => updateField("name", e.target.value)} />
							</FormField>

							<FormField label="Username">
								<input value={profile.username} onChange={e => updateField("username", e.target.value)} />
							</FormField>

							<FormField label="Email Address">
								<input type="email" required value={profile.email} onChange={e => updateField("email", e.target.value)} />
							</FormField>

							<FormField label="Department">
								<input required value={profile.department} onChange={e => updateField("department", e.target.value)} />
							</FormField>

							<FormField label="Academic Year">
								<select value={profile.year} onChange={e => updateField("year", e.target.value)}>
									{["1st Year", "2nd Year", "3rd Year", "4th Year"].map(y => <option key={y}>{y}</option>)}
								</select>
							</FormField>

							<FormField label="College Name">
								<input value={profile.college} onChange={e => updateField("college", e.target.value)} />
							</FormField>

							<FormField label="Date of Birth">
								<input type="date" value={profile.dob} onChange={e => updateField("dob", e.target.value)} />
							</FormField>

							<FormField label="Gender">
								<select value={profile.gender} onChange={e => updateField("gender", e.target.value)}>
									{["Prefer not to say", "Male", "Female", "Other"].map(g => <option key={g}>{g}</option>)}
								</select>
							</FormField>

							<FormField label="Location">
								<input value={profile.location} onChange={e => updateField("location", e.target.value)} />
							</FormField>
						</div>

						<FormField label="About Me">
							<textarea rows="3" maxLength="250" value={profile.bio} onChange={e => updateField("bio", e.target.value)} />
						</FormField>

						<FormField label="GitHub URL">
							<input type="url" value={profile.github} onChange={e => updateField("github", e.target.value)} />
						</FormField>

						<FormField label="Instagram URL">
							<input type="url" value={profile.instagram} onChange={e => updateField("instagram", e.target.value)} />
						</FormField>

						<FormField label="LinkedIn URL">
							<input type="url" value={profile.linkedin} onChange={e => updateField("linkedin", e.target.value)} />
						</FormField>

						<div className="modal-actions">
							<button type="button" className="secondary-btn" onClick={() => setEditOpen(false)}>Cancel</button>
							<button type="submit" className="primary-btn" disabled={saving}>
								{saving ? "Saving..." : "Save Changes ✓"}
							</button>
						</div>
					</form>
				</div>
			)}

			{communityJoinTarget && (
				<div
					className="community-join-overlay"
					role="presentation"
					onMouseDown={(event) => {
						if (event.target === event.currentTarget && !isSubmittingCommunityJoin) setCommunityJoinTarget(null);
					}}
					onKeyDown={(event) => {
						if (event.key === "Escape" && !isSubmittingCommunityJoin) setCommunityJoinTarget(null);
					}}
				>
					<section className="community-join-modal" role="dialog" aria-modal="true" aria-labelledby="community-join-title">
						<header className="community-join-header">
							<div>
								<span>COMMUNITY MEMBERSHIP</span>
								<h2 id="community-join-title">Join {communityJoinTarget.name}</h2>
								<p>Tell the community a little about yourself before joining.</p>
							</div>
							<button type="button" className="community-join-close" onClick={() => setCommunityJoinTarget(null)} disabled={isSubmittingCommunityJoin} aria-label="Close join form">×</button>
						</header>
						<form className="community-join-form" onSubmit={submitCommunityJoin}>
							<div className="community-join-fields">
								<label><span>Name</span><input required maxLength={100} autoComplete="name" value={communityJoinForm.name} onChange={(event) => setCommunityJoinForm((current) => ({ ...current, name: event.target.value }))} /></label>
								<label><span>Department</span><input required maxLength={80} value={communityJoinForm.department} onChange={(event) => setCommunityJoinForm((current) => ({ ...current, department: event.target.value }))} /></label>
								<label><span>Year</span><input required maxLength={40} value={communityJoinForm.year} onChange={(event) => setCommunityJoinForm((current) => ({ ...current, year: event.target.value }))} /></label>
								<label><span>Course</span><input required maxLength={100} placeholder="e.g. B.E. Computer Science" value={communityJoinForm.course} onChange={(event) => setCommunityJoinForm((current) => ({ ...current, course: event.target.value }))} /></label>
								<label><span>Age</span><input required type="number" min="13" max="100" value={communityJoinForm.age} onChange={(event) => setCommunityJoinForm((current) => ({ ...current, age: event.target.value }))} /></label>
							</div>
							<label className="community-join-reason"><span>Why do you want to join?</span><textarea required rows={3} maxLength={500} placeholder="Write 2 or 3 short lines. Press Enter between each line." value={communityJoinForm.reason} onChange={(event) => setCommunityJoinForm((current) => ({ ...current, reason: event.target.value }))} /></label>
							<p className="community-join-help">Use 2 or 3 lines to tell us what interests you about this community.</p>
							{communityJoinError && <p className="community-join-error" role="alert">{communityJoinError}</p>}
							<div className="community-join-actions">
								<button type="button" className="community-join-cancel" onClick={() => setCommunityJoinTarget(null)} disabled={isSubmittingCommunityJoin}>Cancel</button>
								<button type="submit" className="community-join-submit" disabled={isSubmittingCommunityJoin}>{isSubmittingCommunityJoin ? "Joining..." : "Submit and join"}</button>
							</div>
						</form>
					</section>
				</div>
			)}

		</div>
	);
}

function Info({ label, value }) {
	return (
		<div className="info-item">
			<small>{label}</small>
			<strong>{value || "Not provided"}</strong>
		</div>
	);
}

function Avatar({ large = false, image, name }) {
	return (
		<div className={`avatar ${large ? "avatar-large" : ""}`}>
			{image ? <img src={image} alt="Profile" /> : name.charAt(0).toUpperCase()}
		</div>
	);
}

function Stat({ value, label, icon }) {
	return (
		<div className="stat-card">
			<span>{icon}</span>
			<strong>{value}</strong>
			<small>{label}</small>
		</div>
	);
}

function Social({ name, url, icon }) {
	return (
		<div className="social-item">
			<span className="social-icon">{icon}</span>
			<strong>{name}</strong>
			{url ? (
				<a href={url} target="_blank" rel="noopener noreferrer">Visit ↗</a>
			) : (
				<span className="not-connected">Not connected</span>
			)}
		</div>
	);
}

function FormField({ label, children }) {
	return (
		<label className="form-field">
			<span>{label}</span>
			{children}
		</label>
	);
}

function Setting({ title, description, checked, onChange }) {
	return (
		<div className="setting-row">
			<div>
				<strong>{title}</strong>
				<p>{description}</p>
			</div>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				className={`toggle ${checked ? "toggle-on" : ""}`}
				onClick={() => onChange(!checked)}
			>
				<span />
			</button>
		</div>
	);
}

export default Profile;

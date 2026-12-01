import { ArrowRight } from "lucide-react";
import MatchCard from "../components/MatchCard.jsx";
import Avatar from "../components/Avatar.jsx";
import RatingStars from "../components/RatingStars.jsx";
import { withCurrentRatings } from "../utils/matchUtils.js";
import { getLatestRequestBetween } from "../utils/exchangeUtils.js";
import { getUserById } from "../utils/userUtils.js";

// Landing page: what SkillSwap is, a live preview of the user's best matches, how a swap works,
// and one real review.
const STEPS = [
  { title: "List what you know", text: "Add the skills you can teach and the ones you want to learn. Change them whenever you like." },
  { title: "Get matched both ways", text: "We only suggest people where the trade works in both directions, ranked by how many skills line up." },
  { title: "Send a request", text: "Pick what you'll teach and what you'll learn, add a note, and wait for a yes." },
  { title: "Meet, then rate", text: "Agree on a time online or in person. Afterwards, both of you leave a rating that builds trust." },
];

function HomePage({ users, skills, badges, matches: matchCards, reviews, requests, currentUserId, onNavigate, onOpenProfile, onRequest, onReport }) {
  const matches = withCurrentRatings(matchCards, reviews);
  const preview = matches.slice(0, 2);
  const featured = [...reviews].sort((a, b) => b.rating - a.rating || b.createdAt.localeCompare(a.createdAt))[0];
  const featuredBy = featured ? getUserById(users, featured.reviewerId) : null;
  const featuredFor = featured ? getUserById(users, featured.revieweeId) : null;

  return (
    <main className="home">
      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <h1 className="hero__title">Trade what you know for what you want to learn.</h1>
            <p className="hero__lead">
              List the skills you can teach and the ones you're after. SkillSwap finds people where the trade works both
              ways, so nobody pays and both of you learn.
            </p>
            <p className="hero__fact">
              {users.length} members, {skills.length} skills, {matches.length} people ready to swap with you.
            </p>
            <div className="btn-row">
              <button type="button" className="btn btn--primary btn--lg" onClick={() => onNavigate("matches")}>
                See your matches
                <ArrowRight aria-hidden="true" />
              </button>
              <button type="button" className="btn btn--secondary btn--lg" onClick={() => onNavigate("profile")}>
                Edit your skills
              </button>
            </div>
          </div>

          <div className="hero__frame frame" aria-label="Your top matches">
            <div className="hero__frame-bar">
              <span className="label">Your top matches</span>
              <button type="button" className="link-button label" onClick={() => onNavigate("matches")}>
                View all {matches.length}
              </button>
            </div>
            <div className="hero__frame-list">
              {preview.map((match) => {
                const latest = getLatestRequestBetween(requests, currentUserId, match.user.id);
                return (
                  <MatchCard
                    key={match.user.id}
                    match={match}
                    skills={skills}
                    badges={badges[match.user.id]}
                    requestStatus={latest ? latest.status : null}
                    onOpenProfile={onOpenProfile}
                    onRequest={onRequest}
                    onReport={onReport}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="band band--alt" aria-labelledby="how-title">
        <div className="wrap split">
          <div className="split__lead">
            <h2 id="how-title">How a swap works</h2>
            <p className="hero__lead">Each person teaches one thing and learns one thing. No money, no credits.</p>
          </div>
          <ul className="steps">
            {STEPS.map((step) => (
              <li key={step.title} className="steps__item">
                <h3>{step.title}</h3>
                <p className="muted-text">{step.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {featured && featuredBy && featuredFor && (
        <section className="band band--dark" aria-label="A recent review">
          <div className="wrap quote">
            <RatingStars average={featured.rating} count={1} showCount={false} size="lg" />
            <blockquote className="quote__text">“{featured.comment}”</blockquote>
            <div className="quote__by">
              <Avatar src={featuredBy.photo} name={featuredBy.name} size="md" />
              <p>
                <em>
                  {featuredBy.name}, after a session with {featuredFor.name}
                </em>
              </p>
            </div>
            <div className="btn-row">
              <button type="button" className="btn btn--on-dark btn--lg" onClick={() => onNavigate("matches")}>
                See your matches
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      <footer className="footer">
        <div className="wrap footer__inner">
          <span className="footer__brand">
            <img src="/favicon.svg" alt="" width="24" height="24" />
            SkillSwap
          </span>
          <span className="footer__note">Demo photos from pravatar.cc.</span>
        </div>
      </footer>
    </main>
  );
}

export default HomePage;

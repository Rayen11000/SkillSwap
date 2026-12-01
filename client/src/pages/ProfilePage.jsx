import { useState, useEffect } from "react";
import { ArrowLeft, Flag, MessageCircle, Pencil, Send, Settings, Sparkles, Users } from "lucide-react";
import ProfileHeader from "../components/ProfileHeader.jsx";
import SkillList from "../components/SkillList.jsx";
import ReviewList from "../components/ReviewList.jsx";
import ProfileEditForm from "../components/ProfileEditForm.jsx";
import SwapSkills from "../components/SwapSkills.jsx";
import PracticeSkills from "../components/PracticeSkills.jsx";
import ConfirmButton from "../components/ConfirmButton.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { getSkillsFromEntries, getReviewsForUser, getAverageRating } from "../utils/userUtils.js";
import { calculateMatchScore } from "../utils/matchUtils.js";
import { getLatestRequestBetween, canRequestExchange } from "../utils/exchangeUtils.js";

// Feature 1: shows any user's profile. On your own profile you can edit it; on someone else's you
// see how your skills line up and can request a swap or a practice.
function ProfilePage({ user, currentUser, users, skills, badges, categories, skillOptions, practicePartners, reviews, requests, onSaveProfile, isAdmin, hasUpcomingSession, onOpenProfile, onRequest, onReport, onBlock, onOpenSettings, onUpgrade, onOpenChat, onBack }) {
  const isOwnProfile = user.id === currentUser.id;
  // A brand-new account has no skills yet, so its own profile opens straight in edit mode.
  const needsSkills = isOwnProfile && !isAdmin && (user.skillsToTeach.length === 0 || user.skillsToLearn.length === 0);
  const [isEditing, setIsEditing] = useState(needsSkills);

  // Opening another profile always starts in view mode.
  useEffect(() => {
    setIsEditing(needsSkills);
  }, [user.id]);

  const teaches = getSkillsFromEntries(skills, user.skillsToTeach);
  const learns = getSkillsFromEntries(skills, user.skillsToLearn);
  const userReviews = getReviewsForUser(reviews, user.id);
  const rating = getAverageRating(reviews, user.id);
  const firstName = user.name.split(" ")[0];
  const match = isOwnProfile ? null : calculateMatchScore(currentUser, user);
  const latestRequest = isOwnProfile ? null : getLatestRequestBetween(requests, currentUser.id, user.id);
  const practice = isOwnProfile ? null : practicePartners.find((p) => p.userId === user.id);
  const latestPractice = isOwnProfile ? null : getLatestRequestBetween(requests, currentUser.id, user.id, "practice");
  const canPractise = practice && canRequestExchange(requests, currentUser.id, user.id, "practice");
  const canRequest = match && match.isMutual && (!latestRequest || latestRequest.status === "rejected");

  async function handleSave(updatedUser, photoFile) {
    const saved = await onSaveProfile(updatedUser, photoFile);
    if (saved) setIsEditing(false);
  }

  let actions = null;
  if (isOwnProfile && !isEditing) {
    actions = (
      <>
        {/* Admins don't swap skills, so there is nothing to edit. */}
        {!isAdmin && (
          <button type="button" className="btn btn--secondary" onClick={() => setIsEditing(true)}>
            <Pencil aria-hidden="true" />
            Edit profile
          </button>
        )}
        <button type="button" className="btn btn--secondary" onClick={onOpenSettings}>
          <Settings aria-hidden="true" />
          Settings
        </button>
        {onUpgrade && (
          <button type="button" className="btn btn--secondary" onClick={onUpgrade}>
            <Sparkles aria-hidden="true" />
            See Premium
          </button>
        )}
      </>
    );
  } else if (canRequest || canPractise || onOpenChat) {
    actions = (
      <>
        {onOpenChat && (
          <button type="button" className="btn btn--secondary" onClick={() => onOpenChat(user.id)}>
            <MessageCircle aria-hidden="true" />
            Message
          </button>
        )}
        {canRequest && (
          <button type="button" className="btn btn--primary" onClick={() => onRequest(user.id)}>
            <Send aria-hidden="true" />
            Request swap
          </button>
        )}
        {canPractise && (
          <button
            type="button"
            className={`btn ${canRequest ? "btn--secondary" : "btn--primary"}`}
            onClick={() => onRequest(user.id, "practice")}
          >
            <Users aria-hidden="true" />
            Request practice
          </button>
        )}
      </>
    );
  }

  return (
    <main className="page">
      <div className="wrap">
        {!isOwnProfile && (
          <button type="button" className="btn btn--text page__back" onClick={onBack}>
            <ArrowLeft aria-hidden="true" />
            Back
          </button>
        )}

        <div className="profile">
          <aside className="profile__aside">
            <ProfileHeader user={user} rating={rating} badges={badges[user.id]} teachCount={teaches.length} learnCount={learns.length}>
              {actions}
            </ProfileHeader>
            {!isOwnProfile && !isAdmin && (
              <div className="safety">
                <button type="button" className="btn btn--text" onClick={() => onReport(user)}>
                  <Flag aria-hidden="true" />
                  Report user
                </button>
                <ConfirmButton
                  key={user.id}
                  label="Block"
                  variant="text"
                  question={`Block ${firstName}? You won't see each other anywhere on SkillSwap.${
                    hasUpcomingSession
                      ? ` Your upcoming session is cancelled, and ${firstName} is told it was, without a reason.`
                      : ""
                  }`}
                  confirmLabel="Block"
                  onConfirm={() => onBlock(user)}
                />
              </div>
            )}
          </aside>

          <div className="profile__main">
            {needsSkills && (
              <section className="card section-card notice-card" aria-labelledby="welcome-title">
                <h2 id="welcome-title">Welcome to SkillSwap, {firstName}</h2>
                <p>Add at least one skill you can teach and one you want to learn. That's how we find people to swap with.</p>
              </section>
            )}
            {isEditing ? (
              <ProfileEditForm
                user={user}
                skills={skills}
                categories={categories}
                skillOptions={skillOptions}
                onSave={handleSave}
                onCancel={() => setIsEditing(false)}
              />
            ) : (
              <>
                {match && match.isMutual && (
                  <section className="card section-card section-card--accent" aria-labelledby="swap-title">
                    <div className="section-card__head">
                      <h2 id="swap-title">Your swap with {firstName}</h2>
                      {latestRequest && latestRequest.status !== "rejected" && (
                        <StatusBadge status={latestRequest.status} />
                      )}
                    </div>
                    <SwapSkills
                      theyTeachMe={match.theyTeachMe}
                      iTeachThem={match.iTeachThem}
                      skills={skills}
                      partner={user}
                    />
                  </section>
                )}

                {practice && (
                  <section className="card section-card" aria-labelledby="practice-title">
                    <div className="section-card__head">
                      <h2 id="practice-title">Practise with {firstName}</h2>
                      {latestPractice && latestPractice.status !== "rejected" && (
                        <StatusBadge status={latestPractice.status} />
                      )}
                    </div>
                    <PracticeSkills shared={practice.skills} skills={skills} partnerName={firstName} />
                  </section>
                )}

                <section className="card section-card" aria-labelledby="about-title">
                  <h2 id="about-title">About {isOwnProfile ? "you" : firstName}</h2>
                  <p className="bio">{user.bio || "No bio yet."}</p>
                </section>

                <section className="card section-card" aria-label="Skills">
                  <SkillList title="Can teach" skills={teaches} variant="teach" emptyText="No skills to teach listed yet." />
                  <SkillList title="Wants to learn" skills={learns} variant="learn" emptyText="No skills to learn listed yet." />
                </section>

                <section className="card section-card" aria-labelledby="reviews-title">
                  <div className="section-card__head">
                    <h2 id="reviews-title">Reviews</h2>
                    <span className="label">{rating.count} total</span>
                  </div>
                  <ReviewList reviews={userReviews} users={users} onOpenProfile={onOpenProfile} />
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProfilePage;

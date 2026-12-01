import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import Avatar from "../components/Avatar.jsx";
import SessionScheduler from "../components/SessionScheduler.jsx";
import SessionActions from "../components/SessionActions.jsx";
import SessionCard from "../components/SessionCard.jsx";
import ReviewForm from "../components/ReviewForm.jsx";
import { getUserById } from "../utils/userUtils.js";
import { buildIcs, downloadFile } from "../utils/calendarUtils.js";
import {
  getSessionsForUser,
  getRequestsToSchedule,
  getPartnerId,
  getSwapSides,
  canCompleteSession,
  getReviewBy,
  getTodayISO,
} from "../utils/exchangeUtils.js";

// Features 4 and 5: schedule sessions for accepted requests, list upcoming and past sessions,
// mark sessions as done and review partners afterwards.
function SessionsPage({ sessions, requests, reviews, users, skills, currentUserId, schedulingRequestId, onStartScheduling, onCancelScheduling, onSchedule, onEditSession, onCancelSession, onComplete, onSubmitReview, onOpenProfile }) {
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [reviewingSessionId, setReviewingSessionId] = useState(null);

  const todayISO = getTodayISO();
  // A partner who just became hidden (blocked, banned) has no profile to show.
  const hasPartner = (item) => Boolean(getUserById(users, getPartnerId(item, currentUserId)));
  const visibleRequests = requests.filter(hasPartner);
  const visibleSessions = sessions.filter((s) => hasPartner(s) && visibleRequests.some((r) => r.id === s.requestId));
  const { upcoming, past, cancelled } = getSessionsForUser(visibleSessions, currentUserId);
  const toSchedule = getRequestsToSchedule(visibleRequests, visibleSessions, currentUserId);
  const schedulingRequest = visibleRequests.find((r) => r.id === schedulingRequestId) || null;
  const skillById = (id) => skills.find((s) => s.id === id) || { name: "Unknown skill" };
  const requestById = (id) => requests.find((r) => r.id === id);
  const toReview = past.filter((s) => !getReviewBy(reviews, s.id, currentUserId)).length;

  function renderSession(session) {
    const partner = getUserById(users, getPartnerId(session, currentUserId));
    const sides = getSwapSides(requestById(session.requestId), currentUserId);
    const isReviewing = reviewingSessionId === session.id;
    const isUpcoming = session.status === "upcoming";
    const isEditing = isUpcoming && editingSessionId === session.id;

    function handleAddToCalendar() {
      const about =
        session.type === "practice"
          ? `Practise ${skillById(sides.iLearn).name} together.`
          : `You teach ${skillById(sides.iTeach).name}, you learn ${skillById(sides.iLearn).name}.`;
      downloadFile(`skillswap-${session.date}.ics`, buildIcs(session, `SkillSwap with ${partner.name}`, about), "text/calendar;charset=utf-8");
    }
    return (
      <SessionCard
        key={session.id}
        session={session}
        partner={partner}
        iTeach={skillById(sides.iTeach)}
        iLearn={skillById(sides.iLearn)}
        canComplete={canCompleteSession(session, todayISO)}
        myReview={getReviewBy(reviews, session.id, currentUserId)}
        isReviewing={isReviewing}
        onComplete={onComplete}
        onStartReview={setReviewingSessionId}
        onOpenProfile={onOpenProfile}
        actions={
          isUpcoming &&
          !isEditing && (
            <SessionActions
              session={session}
              partnerName={partner.name.split(" ")[0]}
              onAddToCalendar={handleAddToCalendar}
              onEdit={setEditingSessionId}
              onCancel={(reason) => onCancelSession(session.id, reason)}
            />
          )
        }
      >
        {isEditing && (
          <SessionScheduler
            request={requestById(session.requestId)}
            partner={partner}
            iTeach={skillById(sides.iTeach)}
            iLearn={skillById(sides.iLearn)}
            todayISO={todayISO}
            session={session}
            onSchedule={async (draft) => {
              const saved = await onEditSession(session.id, draft);
              if (saved) setEditingSessionId(null);
            }}
            onCancel={() => setEditingSessionId(null)}
          />
        )}
        {isReviewing && (
          <ReviewForm
            sessionId={session.id}
            partnerName={partner.name}
            onCancel={() => setReviewingSessionId(null)}
            onSubmit={async (review) => {
              const saved = await onSubmitReview({ ...review, sessionId: session.id, revieweeId: partner.id });
              if (saved) setReviewingSessionId(null);
            }}
          />
        )}
      </SessionCard>
    );
  }

  let description = `${upcoming.length} upcoming.`;
  if (toReview > 0) description += ` ${toReview} past ${toReview === 1 ? "session needs" : "sessions need"} your review.`;

  return (
    <main className="page">
      <div className="wrap stack">
        <PageHeader title="Sessions" description={description} />

        {schedulingRequest && (
          <SessionScheduler
            key={schedulingRequest.id}
            request={schedulingRequest}
            partner={getUserById(users, getPartnerId(schedulingRequest, currentUserId))}
            iTeach={skillById(getSwapSides(schedulingRequest, currentUserId).iTeach)}
            iLearn={skillById(getSwapSides(schedulingRequest, currentUserId).iLearn)}
            todayISO={todayISO}
            onSchedule={onSchedule}
            onCancel={onCancelScheduling}
          />
        )}

        {toSchedule.length > 0 && !schedulingRequest && (
          <section className="card section-card" aria-labelledby="to-schedule-title">
            <h2 id="to-schedule-title">Ready to schedule</h2>
            <ul className="rows rows--plain">
              {toSchedule.map((request) => {
                const partner = getUserById(users, getPartnerId(request, currentUserId));
                const sides = getSwapSides(request, currentUserId);
                return (
                  <li key={request.id} className="row to-schedule">
                    <Avatar src={partner.photo} name={partner.name} size="md" />
                    <div className="to-schedule__text">
                      <strong>{partner.name}</strong>
                      <span className="muted">
                        {request.type === "practice"
                          ? `Practise ${skillById(sides.iLearn).name} together`
                          : `${skillById(sides.iTeach).name} for ${skillById(sides.iLearn).name}`}
                      </span>
                    </div>
                    <button type="button" className="btn btn--primary" onClick={() => onStartScheduling(request.id)}>
                      <CalendarPlus aria-hidden="true" />
                      Schedule
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="stack-sm" aria-labelledby="upcoming-title">
          <h2 id="upcoming-title">Upcoming</h2>
          {upcoming.length === 0 ? (
            <p className="card empty">No sessions planned. Accept a request, then schedule it here.</p>
          ) : (
            <ul className="card card--flush rows">{upcoming.map(renderSession)}</ul>
          )}
        </section>

        <section className="stack-sm" aria-labelledby="past-title">
          <h2 id="past-title">Past</h2>
          {past.length + cancelled.length === 0 ? (
            <p className="card empty">Finished and cancelled sessions will show here.</p>
          ) : (
            <ul className="card card--flush rows">{[...past, ...cancelled].sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`)).map(renderSession)}</ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default SessionsPage;

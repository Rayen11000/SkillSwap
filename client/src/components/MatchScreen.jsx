import { motion } from "framer-motion";
import { MessageCircle, Send } from "lucide-react";
import Avatar from "./Avatar.jsx";
import SwapSkills from "./SwapSkills.jsx";

// "It's a match!": shown when both people swiped right on each other.
// keepLabel: text of the button that closes the screen (default "Keep swiping").
function MatchScreen({ card, currentUser, skills, onSendRequest, onMessage, onKeepSwiping, keepLabel = "Keep swiping" }) {
  const { user, theyTeachMe, iTeachThem } = card;
  const firstName = user.name.split(" ")[0];

  return (
    <motion.section
      className="card match-screen"
      role="alert"
      aria-labelledby="match-title"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
    >
      <h1 id="match-title" className="match-screen__title">It's a match!</h1>
      <div className="match-screen__people">
        <Avatar src={currentUser.photo} name={currentUser.name} size="lg" />
        <Avatar src={user.photo} name={user.name} size="lg" />
      </div>
      <p className="match-screen__text">You and {user.name} both want to swap skills.</p>
      <SwapSkills theyTeachMe={theyTeachMe} iTeachThem={iTeachThem} skills={skills} partner={user} />
      <div className="btn-row match-screen__actions">
        <button type="button" className="btn btn--secondary" onClick={onKeepSwiping}>
          {keepLabel}
        </button>
        <button type="button" className="btn btn--secondary" onClick={() => onMessage(user.id)}>
          <MessageCircle aria-hidden="true" />
          Message
        </button>
        <button type="button" className="btn btn--primary" onClick={() => onSendRequest(user.id)}>
          <Send aria-hidden="true" />
          Send {firstName} a swap request
        </button>
      </div>
    </motion.section>
  );
}

export default MatchScreen;

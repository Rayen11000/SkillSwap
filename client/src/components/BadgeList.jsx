import { Award, CalendarCheck, Handshake, Languages, Star } from "lucide-react";

const BADGES = {
  "first-swap": { label: "First Swap", title: "Finished a first swap session", Icon: Handshake },
  "five-sessions": { label: "5 Sessions", title: "Finished 5 sessions", Icon: CalendarCheck },
  "ten-sessions": { label: "10 Sessions", title: "Finished 10 sessions", Icon: Award },
  "top-rated": { label: "Top Rated", title: "4.5 stars or more from at least 5 reviews", Icon: Star },
  polyglot: { label: "Polyglot", title: "Swaps in or teaches 3 languages or more", Icon: Languages },
};

// Badges someone earned (the Premium one is shown separately). ids come from GET /api/users/badges.
function BadgeList({ ids = [] }) {
  const known = ids.filter((id) => BADGES[id]);
  if (known.length === 0) return null;

  return (
    <ul className="badges" aria-label="Badges">
      {known.map((id) => {
        const { label, title, Icon } = BADGES[id];
        return (
          <li key={id} className="earned" title={title}>
            <Icon aria-hidden="true" />
            {label}
          </li>
        );
      })}
    </ul>
  );
}

export default BadgeList;

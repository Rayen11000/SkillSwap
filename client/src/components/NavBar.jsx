import { LogOut } from "lucide-react";
import Avatar from "./Avatar.jsx";

// Fixed top bar: brand (goes to homePage), page links with optional counts, the logged-in user and Log out.
// On phones the links become an icon bar at the bottom of the screen.
// links: [{ id, label, Icon, count? }]
function NavBar({ currentUser, links, activePage, homePage, onNavigate, onLogOut }) {
  return (
    <header className="nav">
      <nav className="wrap nav__inner" aria-label="Main">
        <button type="button" className="nav__brand" onClick={() => onNavigate(homePage)}>
          <img className="nav__mark" src="/favicon.svg" alt="" />
          <span className="nav__brand-name">SkillSwap</span>
        </button>
        <ul className="nav__links">
          {links.map((link) => (
            <li key={link.id}>
              <button
                type="button"
                className="nav__link"
                aria-current={activePage === link.id ? "page" : undefined}
                onClick={() => onNavigate(link.id)}
              >
                <link.Icon className="nav__icon" aria-hidden="true" />
                <span>{link.label}</span>
                {link.count > 0 && (
                  <span className="nav__count" aria-label={`${link.count} need attention`}>
                    {link.count}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="nav__user" onClick={() => onNavigate("profile")} aria-label="My profile">
          <span className="nav__user-name">{currentUser.name}</span>
          <Avatar src={currentUser.photo} name={currentUser.name} size="sm" />
        </button>
        <button type="button" className="nav__logout" onClick={onLogOut} aria-label="Log out" title="Log out">
          <LogOut aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}

export default NavBar;

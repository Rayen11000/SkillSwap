import { LogOut } from "lucide-react";
import Avatar from "./Avatar.jsx";
import NotificationBell from "./NotificationBell.jsx";

// Fixed top bar: notification bell, brand (goes to homePage), page links with optional counts, the logged-in user and Log out.
// On phones the links become an icon bar at the bottom of the screen.
// links: [{ id, label, Icon, count?, desktopOnly? }]. desktopOnly ones aren't in the phone bar.
function NavBar({ currentUser, links, activePage, homePage, notifications, onOpenNotification, onReadNotification, onReadAllNotifications, onNavigate, onLogOut }) {
  return (
    <header className="nav">
      <nav className="wrap nav__inner" aria-label="Main">
        <button type="button" className="nav__brand" onClick={() => onNavigate(homePage)}>
          <img className="nav__mark" src="/favicon.svg" alt="" />
          <span className="nav__brand-name">SkillSwap</span>
        </button>
        <ul className="nav__links">
          {links.map((link) => (
            <li key={link.id} className={link.desktopOnly ? "nav__item--desktop" : undefined}>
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
        <NotificationBell
          notifications={notifications}
          onOpen={onOpenNotification}
          onRead={onReadNotification}
          onReadAll={onReadAllNotifications}
        />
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

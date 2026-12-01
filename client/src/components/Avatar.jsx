import { useState, useEffect } from "react";
import { getInitials } from "../utils/userUtils.js";

// Round user photo, decorative (the name is always shown next to it).
// Falls back to initials when there is no photo or it fails to load.
function Avatar({ src, name, size = "md" }) {
  const [failed, setFailed] = useState(false);

  // A new photo URL gets a fresh chance to load.
  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = src && !failed;

  return (
    <span className={`avatar avatar--${size}`} aria-hidden="true">
      {showImage ? (
        <img src={src} alt="" onError={() => setFailed(true)} />
      ) : (
        getInitials(name || "?")
      )}
    </span>
  );
}

export default Avatar;

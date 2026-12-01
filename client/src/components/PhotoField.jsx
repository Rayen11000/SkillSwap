import { useState, useEffect } from "react";
import Avatar from "./Avatar.jsx";
import { isUploadedPhoto, validatePhotoFile } from "../utils/userUtils.js";

// Choose, preview, change or remove a profile photo. Nothing is uploaded here: the parent keeps the
// chosen file and sends it when the whole form is saved.
// photo: the saved photo (uploaded path or link). file: a newly chosen File, which wins over `photo`.
function PhotoField({ photo = "", file, name, error, onPhotoChange, onFileChange, allowLink = false }) {
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");
  const [showLink, setShowLink] = useState(false);

  // Local preview of the chosen file, released when it changes.
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleChoose(event) {
    const chosen = event.target.files[0];
    event.target.value = ""; // so the same file can be picked again after removing it
    if (!chosen) return;
    const problem = validatePhotoFile(chosen);
    setFileError(problem || "");
    if (problem) return;
    onFileChange(chosen);
    setShowLink(false);
  }

  function handleRemove() {
    setFileError("");
    onFileChange(null);
    if (onPhotoChange) onPhotoChange("");
  }

  // A link replaces a chosen file or an uploaded photo.
  function handleUseLink() {
    setFileError("");
    onFileChange(null);
    if (isUploadedPhoto(photo)) onPhotoChange("");
    setShowLink(true);
  }

  const hasPhoto = Boolean(file || photo);
  const message = fileError || error;

  return (
    <div className="photo-field">
      <Avatar src={file ? preview : photo} name={name} size="lg" />
      <div className="field" role="group" aria-label="Profile photo">
        <span className="field__label">Profile photo</span>
        <div className="photo-field__actions">
          <label className="btn btn--secondary">
            {hasPhoto ? "Change photo" : "Choose photo"}
            <input
              type="file"
              className="visually-hidden"
              accept="image/*"
              aria-describedby="photo-message"
              onChange={handleChoose}
            />
          </label>
          {hasPhoto && (
            <button type="button" className="btn btn--text" onClick={handleRemove}>
              Remove
            </button>
          )}
          {allowLink && !showLink && (
            <button type="button" className="btn btn--text" onClick={handleUseLink}>
              Use a link instead
            </button>
          )}
        </div>
        {showLink && (
          <input
            className="input"
            type="url"
            value={photo}
            placeholder="https://"
            aria-label="Photo link"
            aria-invalid={error ? "true" : undefined}
            onChange={(e) => onPhotoChange(e.target.value)}
          />
        )}
        {message ? (
          <p id="photo-message" className="field__error" role="alert">{message}</p>
        ) : (
          <span id="photo-message" className="field__hint">JPG, PNG or WebP, up to 5 MB. Optional.</span>
        )}
      </div>
    </div>
  );
}

export default PhotoField;

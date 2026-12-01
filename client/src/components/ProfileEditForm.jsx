import { useState } from "react";
import PhotoField from "./PhotoField.jsx";
import SkillPicker from "./SkillPicker.jsx";
import { validateProfile } from "../utils/userUtils.js";

// Edits the logged-in user's profile. Works on a local draft; nothing changes until Save.
function ProfileEditForm({ user, skills, categories, skillOptions, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    name: user.name,
    bio: user.bio,
    photo: user.photo,
    location: user.location,
    skillsToTeach: user.skillsToTeach,
    skillsToLearn: user.skillsToLearn,
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const idsOf = (entries) => entries.map((entry) => entry.skillId);

  function updateField(field, value) {
    setDraft({ ...draft, [field]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const found = validateProfile(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    const updated = {
      ...user,
      ...draft,
      name: draft.name.trim(),
      bio: draft.bio.trim(),
      photo: draft.photo.trim(),
      location: draft.location.trim(),
    };
    await onSave(updated, photoFile);
    setSaving(false);
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate aria-labelledby="edit-title">
      <h2 id="edit-title">Edit profile</h2>

      <div className="form__row">
        <div className="field">
          <label className="field__label" htmlFor="name">Name</label>
          <input
            id="name"
            className="input"
            value={draft.name}
            autoComplete="name"
            aria-invalid={errors.name ? "true" : undefined}
            onChange={(e) => updateField("name", e.target.value)}
          />
          {errors.name && <p className="field__error">{errors.name}</p>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="location">Location</label>
          <input
            id="location"
            className="input"
            value={draft.location}
            placeholder="City, country or “Online only”"
            onChange={(e) => updateField("location", e.target.value)}
          />
        </div>
      </div>

      <PhotoField
        photo={draft.photo}
        file={photoFile}
        name={draft.name}
        error={errors.photo}
        onPhotoChange={(photo) => updateField("photo", photo)}
        onFileChange={setPhotoFile}
        allowLink
      />

      <div className="field">
        <label className="field__label" htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          className="input"
          value={draft.bio}
          aria-invalid={errors.bio ? "true" : undefined}
          onChange={(e) => updateField("bio", e.target.value)}
        />
        {errors.bio ? (
          <p className="field__error">{errors.bio}</p>
        ) : (
          <span className="field__hint">{draft.bio.length} / 280 characters</span>
        )}
      </div>

      <SkillPicker
        legend="Skills you can teach"
        hint="Skills you picked to learn are greyed out here."
        skills={skills}
        categories={categories}
        skillOptions={skillOptions}
        entries={draft.skillsToTeach}
        blockedIds={idsOf(draft.skillsToLearn)}
        variant="teach"
        error={errors.skillsToTeach}
        onChange={(entries) => updateField("skillsToTeach", entries)}
      />

      <SkillPicker
        legend="Skills you want to learn"
        hint="Skills you picked to teach are greyed out here."
        skills={skills}
        categories={categories}
        skillOptions={skillOptions}
        entries={draft.skillsToLearn}
        blockedIds={idsOf(draft.skillsToTeach)}
        variant="learn"
        error={errors.skillsToLearn}
        onChange={(entries) => updateField("skillsToLearn", entries)}
      />

      <div className="form__actions">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? "Saving…" : "Save profile"}
        </button>
      </div>
    </form>
  );
}

export default ProfileEditForm;

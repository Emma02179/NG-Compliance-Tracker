/* ==========================================================================
   STORAGE
   Thin wrapper around localStorage so checklist state and roadmap
   settings survive page reloads. Keys are namespaced under "nrct:"
   (Nigerian Regulatory Compliance Tracker) to avoid collisions.
   ========================================================================== */

const Storage = {
  _key(regId) {
    return `nrct:checklist:${regId}`;
  },

  // Returns an array of booleans matching the length of a checklist.
  getChecklist(regId, length) {
    try {
      const raw = localStorage.getItem(this._key(regId));
      const saved = raw ? JSON.parse(raw) : [];
      // Pad/truncate in case the checklist length changed since last save.
      const result = new Array(length).fill(false);
      for (let i = 0; i < Math.min(length, saved.length); i++) {
        result[i] = !!saved[i];
      }
      return result;
    } catch (e) {
      console.warn("Storage.getChecklist failed", e);
      return new Array(length).fill(false);
    }
  },

  setChecklistItem(regId, index, checked, length) {
    const current = this.getChecklist(regId, length);
    current[index] = checked;
    localStorage.setItem(this._key(regId), JSON.stringify(current));
    return current;
  },

  getCompletionCount(regId, length) {
    return this.getChecklist(regId, length).filter(Boolean).length;
  },

  // --- Roadmap organization details (name + saved sector) ---
  getOrgProfile() {
    try {
      const raw = localStorage.getItem("nrct:org-profile");
      return raw ? JSON.parse(raw) : { name: "", sector: "" };
    } catch (e) {
      return { name: "", sector: "" };
    }
  },

  setOrgProfile(profile) {
    localStorage.setItem("nrct:org-profile", JSON.stringify(profile));
  },
};

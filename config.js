/*
 * ============================================================
 *  EDIT YOUR WEDDING DETAILS HERE
 *  Everything on the invite is filled in from this one file.
 *  Times use ISO format: "YYYY-MM-DDTHH:MM:SS+05:30" (IST).
 * ============================================================
 */
window.INVITE = {
  groom: {
    name: "Groom Name",
    parents: "Son of Mr. & Mrs. Groom's Parents",
  },
  bride: {
    name: "Bride Name",
    parents: "Daughter of Mr. & Mrs. Bride's Parents",
  },

  // Shown on the wax seal of the envelope
  initials: "G & B",

  // Main wedding muhurat — the countdown counts down to this
  weddingDate: "2027-02-14T11:30:00+05:30",
  timeZone: "Asia/Kolkata",

  blessingLine: "With the blessings of our families",
  inviteLine: "We joyfully invite you and your family to celebrate the wedding of",

  venue: {
    name: "Venue Name",
    address: "Venue address, City, State",
    // Text that Google Maps should search for (venue name + city works best)
    mapQuery: "Gateway of India, Mumbai",
  },

  events: [
    { title: "Haldi",     icon: "🌼", date: "2027-02-13T09:00:00+05:30", place: "Venue Name, City", note: "Wear yellow" },
    { title: "Mehendi",   icon: "🌿", date: "2027-02-13T16:00:00+05:30", place: "Venue Name, City", note: "Wear green" },
    { title: "Wedding",   icon: "🔥", date: "2027-02-14T11:30:00+05:30", place: "Venue Name, City", note: "Traditional attire" },
    { title: "Reception", icon: "✨", date: "2027-02-14T19:30:00+05:30", place: "Venue Name, City", note: "Formal / Indo-western" },
  ],

  // WhatsApp number for RSVP, with country code and no "+" or spaces. Leave "" to hide the button.
  rsvpWhatsApp: "910000000000",
  hashtag: "#GroomWedsBride",

  // Optional: put an mp3 at assets/music.mp3 and set this to "assets/music.mp3".
  // When empty, a soft generated melody plays instead.
  music: "",
};

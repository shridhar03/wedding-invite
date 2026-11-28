/*
 * ============================================================
 *  EDIT YOUR WEDDING DETAILS HERE
 *  Everything on the invite is filled in from this one file.
 *  Dates use ISO format: "YYYY-MM-DDTHH:MM:SS+05:30" (IST).
 * ============================================================
 */
window.INVITE = {
  groom: "Groom",
  bride: "Bride",
  monogram: "G & B", // shown on the calendar and the letter

  togetherLine: "Together with their families",
  inviteLine: "invite you to celebrate their wedding",

  // Wedding day and the time the evening starts (used for the calendar + "Add to my calendar")
  date: "2027-06-12T17:30:00+05:30",
  endDate: "2027-06-13T00:30:00+05:30",
  timeZone: "Asia/Kolkata",
  dateNote: "welcome drinks at half past five",

  letter: {
    greeting: "Dear family and friends",
    body:
      "We have waited a long time for this evening, and we want to share it with the people we love most. " +
      "Please join us for a night of music, candlelight and dancing as we promise each other forever.",
    signoff: "With love,",
  },

  // "The evening" timeline
  timeline: [
    { time: "5:30 PM", title: "Welcome", text: "Drinks and music in the foyer" },
    { time: "6:00 PM", title: "Ceremony", text: "Our vows beneath the chandelier" },
    { time: "7:00 PM", title: "Dinner", text: "A long table by candlelight" },
    { time: "9:00 PM", title: "First dance", text: "Then the floor is yours" },
    { time: "11:30 PM", title: "Sparklers", text: "A golden send-off under the stars" },
  ],

  venue: {
    name: "The Venue Name",
    address: "Street address, City, State",
    mapQuery: "Gateway of India, Mumbai", // what Google Maps should search for
    photo: "", // optional: put a photo at assets/venue.jpg and write "assets/venue.jpg"
    byCar: "Valet parking at the main entrance all evening.",
    stay: "Rooms are held for our guests at the hotel next door.",
  },

  dressCode: {
    line: "Black tie, in fabrics that catch the candlelight",
    forHer: "Floor-length gowns or sarees in deep jewel tones, ruby, wine, gold or black.",
    forHim: "Black tuxedo or a dark sherwani. A touch of red is always welcome.",
  },

  notes: [
    { title: "Gifts", text: "Your presence is the only gift we need. If you would like to give something, a contribution to our honeymoon would make us very happy." },
    { title: "An evening for grown-ups", text: "We love your little ones, but this night is planned for adults only." },
    { title: "Unplugged vows", text: "Please keep phones away during the ceremony. Our photographer will share every picture with you." },
  ],

  // RSVP replies are sent to this WhatsApp number (country code, no + or spaces)
  rsvpWhatsApp: "910000000000",

  // Optional: put an mp3 at assets/music.mp3 and write "assets/music.mp3".
  // When empty, a soft generated melody plays instead.
  music: "",
};

/*
  ============================================================
   SHADI CARD SETTINGS  (sirf yahi file edit karni hai)
  ============================================================

   RULES:
   1. Sirf  "quotes"  ke ANDAR wala text badlein.
   2. Quotes "  aur line ke aakhir wala comma ,  delete na karein.
   3. Save karein (Ctrl + S), phir browser mein page refresh karein.

   DATE ka format:  "YYYY-MM-DD"   misaal: 15 January 2027  =  "2027-01-15"
   TIME ka format:  24 ghante      misaal: 5:00 PM = "17:00",  8:30 PM = "20:30"
   Din ka naam (Friday waghera) khud ban jata hai.
*/

window.CONFIG = {

  // ---------- DULHA / DULHAN ----------
  bride: "Ruqaiya",
  groom: "Shahzad",

  // Waldain ke naam (optional). Khali "" chorein to nazar nahi aayenge.
  brideParents: "Daughter of M. Yousuf",
  groomParents: "Son of Saleem Ismail",

  // ---------- NIKAH ----------
  nikah: {
    date: "2027-01-15",    // <-- CHANGE: asli date likhein
    time: "17:00",         // <-- CHANGE: asli time likhein
    venue: "Habibiya Masjid",
    area: "Dhoraji, Karachi"
  },

  // ---------- BARAAT ----------
  baraat: {
    date: "2027-01-16",    // <-- CHANGE
    time: "20:00",         // <-- CHANGE
    venue: "Gulzar Community Hall",
    area: "Dhoraji, Karachi"
  },

  // ---------- WALIMA ----------
  walima: {
    date: "2027-01-17",    // <-- CHANGE
    time: "20:00",         // <-- CHANGE
    venue: "Faisal Marquee",
    area: "Shahrah-e-Faisal, Karachi"
  },

  // ---------- RSVP (WhatsApp) ----------
  // Country code ke saath, bina + , bina space, bina shuru wala 0.
  // Misaal: 0300-1234567  =  "923001234567"
  whatsappNumber: "923022870550",

  whatsappMessage: "Assalam o Alaikum! I would love to confirm my attendance at the wedding of Ruqaiya & Shahzad.",

  // ---------- AAKHRI PAIGHAM ----------
  closingMessage: "Your presence and duas will make our joy complete. We look forward to celebrating with you.",

  // ---------- MUSIC (optional) ----------
  // "music.wav" card ki apni dhun hai. Apna gaana lagana ho to file isi folder
  // mein rakhein aur neeche uska naam likhein, misaal "music.mp3".
  musicFile: "music.wav"
};

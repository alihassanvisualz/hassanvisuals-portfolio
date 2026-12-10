/* =========================================================
   HASSAN VISUALS — EDIT THIS FILE TO UPDATE THE WEBSITE
   ---------------------------------------------------------
   Each work item can use EITHER:
     youtube: "VIDEO_ID"        (the part after watch?v= or youtu.be/)
     video:   "/work/file.mp4"  (upload the file to the /work folder)
   Optional:
     poster:  "/work/file.jpg"  (cover image)
     ratio:   "16:9" | "9:16" | "1:1" | "4:5"
     image:   "/work/file.jpg"  (for design pieces, no video)
   category must be one of the names in `categories`.
   Leave the media empty to show a styled placeholder.
   ========================================================= */

window.SITE = {
  contact: {
    email: "",          // e.g. "contact@hassanvisuals.com"
    whatsapp: "",       // digits with country code, e.g. "923001234567"
    web3formsKey: ""    // free key from web3forms.com
  },

  showreel: { youtube: "", video: "", poster: "" },

  categories: ["Sports", "Reels & Ads", "AI Video", "Design"],

  work: [
    { title: "Football match highlights", client: "Sports Cartel", category: "Sports", ratio: "16:9", length: "1:24", youtube: "" },
    { title: "Cricket final recap", client: "Client", category: "Sports", ratio: "16:9", length: "2:10", youtube: "" },
    { title: "Player mixtape", client: "Client", category: "Sports", ratio: "9:16", length: "0:45", youtube: "" },
    { title: "Product launch ad", client: "Brand", category: "Reels & Ads", ratio: "9:16", length: "0:30", youtube: "" },
    { title: "Creator vlog edit", client: "YouTuber", category: "Reels & Ads", ratio: "16:9", length: "8:12", youtube: "" },
    { title: "Gym promo reel", client: "Brand", category: "Reels & Ads", ratio: "9:16", length: "0:22", youtube: "" },
    { title: "AI fragrance film", client: "Concept", category: "AI Video", ratio: "16:9", length: "0:28", youtube: "" },
    { title: "AI stadium scene", client: "Concept", category: "AI Video", ratio: "9:16", length: "0:15", youtube: "" },
    { title: "Match-day poster", client: "Sports Cartel", category: "Design", ratio: "4:5", image: "" },
    { title: "YouTube thumbnail set", client: "Creator", category: "Design", ratio: "16:9", image: "" }
  ],

  // Only real reviews from Fiverr or clients
  reviews: [
    // { text: "Fast delivery and great transitions.", name: "Client name", country: "USA" }
  ]
};

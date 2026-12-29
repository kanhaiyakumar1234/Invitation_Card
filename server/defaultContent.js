// Template used for every new invitation. Its shape also defines which fields
// the server accepts when an invitation is saved (see sanitize() in index.js).
export const defaultContent = {
  groom: {
    name: "Rahul",
    full: "Rahul Verma",
    parents: "Son of Mr. & Mrs. Verma",
    father: "Mr. Suresh Verma",
    mother: "Mrs. Sunita Verma",
    location: "Jaipur, Rajasthan",
  },
  bride: {
    name: "Priya",
    full: "Priya Sharma",
    parents: "Daughter of Mr. & Mrs. Sharma",
    father: "Mr. Anil Sharma",
    mother: "Mrs. Meena Sharma",
    location: "Udaipur, Rajasthan",
  },
  // Local time, format: YYYY-MM-DDTHH:mm
  date: "2027-02-14T11:00",
  story:
    "From a chance meeting to a lifetime together. With the blessings of our families, we invite you to celebrate the beginning of our forever.",
  engagement: {
    title: "Engagement",
    date: "5 December 2026",
    venue: "Lotus Banquet, Jaipur",
    text: "On a beautiful evening surrounded by our loved ones, we exchanged rings and promised to begin our journey together.",
  },
  // Exactly two families: [0] = bride's, [1] = groom's
  family: [
    {
      title: "Bride's Family",
      members: ["Mr. Sharma (Father)", "Mrs. Sharma (Mother)", "Ankit Sharma (Brother)"],
    },
    {
      title: "Groom's Family",
      members: ["Mr. Verma (Father)", "Mrs. Verma (Mother)", "Neha Verma (Sister)"],
    },
  ],
  events: [
    { title: "Haldi", date: "12 Feb 2027", time: "10:00 AM", venue: "Rose Garden Lawn, Jaipur", icon: "🌼" },
    { title: "Mehendi", date: "12 Feb 2027", time: "4:00 PM", venue: "Rose Garden Lawn, Jaipur", icon: "🌿" },
    { title: "Sangeet", date: "13 Feb 2027", time: "7:00 PM", venue: "Royal Palace Banquet, Jaipur", icon: "🎶" },
    { title: "Wedding", date: "14 Feb 2027", time: "11:00 AM", venue: "Grand Palace Hall, Jaipur", icon: "💍" },
    { title: "Reception", date: "14 Feb 2027", time: "8:00 PM", venue: "Grand Palace Hall, Jaipur", icon: "🥂" },
  ],
  venue: {
    name: "Grand Palace Hall",
    address: "MI Road, Jaipur, Rajasthan, India",
    mapQuery: "Grand Palace Hall, MI Road, Jaipur",
  },
  // WhatsApp number with country code, digits only
  rsvpWhatsApp: "919999999999",
  contact: [
    { name: "Priya's family", phone: "+91 99999 99999" },
    { name: "Rahul's family", phone: "+91 88888 88888" },
  ],
};

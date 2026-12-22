// Public configuration only. Never put secrets or credentials here.
window.FOURWELL = {
  email: "fourwell.co@gmail.com", // public business enquiry address
  deliveryEnabled: false, // true only after the /api/enquiry endpoint is configured and tested
  portfolio: {
    design: [], // { title, description, src: "assets/project.jpg", alt: "Describe the artwork" }
    reels: [],  // { title, description, src: "assets/reel.mp4", poster: "assets/reel-poster.webp", alt: "Describe the video" }
    brands: []  // { title, description, src: "assets/client.webp", alt: "Client logo" }
  }
};

/**
 * Every outbound link on the site lives here. Edit these, nothing else.
 * Any element with data-link="key" gets its href from this list.
 */
const LINKS = {
  bundle1: "https://pinkstonestudio.gumroad.com/l/lexi-la-jolla-cove-sun",
  bundle2: "https://pinkstonestudio.gumroad.com/l/lexi-beach-house-soiree",
  bundle3: "https://pinkstonestudio.gumroad.com/l/ultimate-glam",

  x: "https://x.com/xPlaywithLexi",
  patreon: "https://www.patreon.com/cw/LexiandAryana", // shared by Lexi and Aryana
  fanvue: "https://fanvue.com/xplaywithlexi",
  aryana: "https://aryanacortez.com/", // Aryana's own site


  heartandsol: "https://www.myheartandsol.com/",

  // Contact form: FormSubmit emails each message to this address, so it never appears on the page.
  // After activating, swap the address for the random string FormSubmit gives you.
  form: "https://formsubmit.co/ajax/digitalstoneai@gmail.com",

  gumroad: "https://pinkstonestudio.gumroad.com/", // the PinkStone Studio store, all packs
  instagram: "https://www.instagram.com/daydreamlexi",
  facebook: "https://www.facebook.com/daydreamlexi",

  // PinkStone Studios is not open yet (owner, 2026-12-23), so both go to this site's own coming soon page.
  // When it opens: studio "https://pinkstonestudios.com/" and studio_gallery "https://pinkstonestudios.com/gallery.html";
  // PinkStone-web/_tools/assemble.py turns those into https://pinkstonestudios.com/ addresses.
  studio: "coming-soon.html",
  studio_gallery: "coming-soon.html",
};

/**
 * Site Catalog, Routes, Texture Manifest & HTML Route Templates
 * Mirroring the complete 10-route SPA structure (Home, About, 8 Case Studies).
 */
(function () {
  const CROSS_COLLAPSED_H = "11,11.75 11,11.75 11,10.249 11,10.249 11,11";
  const CROSS_COLLAPSED_V = "11.75,11 11.75,11 10.249,11 10.249,11 11,10.999";

  const ARROW_PATH =
    "M27,29.4l-0.2-0.2l-0.3-0.3l-0.2-0.2l-0.2,0.2l0.2,0.2l0,0l-0.2-0.2l-2.7,2.7V22v-0.2h-0.2h-0.4h-0.2V22v9.6l-2.7-2.7l-0.2,0.2h0l0.2-0.2l-0.2-0.2l-0.2,0.2l-0.3,0.3L19,29.4l0.2,0.2l3.2,3.2l0,0l0.2,0.2l0.2-0.2l0,0l-0.2,0.2l0.3,0.3L23,33h0l0,0l-0.1,0.1l0.2,0.2l0,0l0,0l0.2-0.2L23,33l0,0l0,0l0.2,0.2l0.3-0.3l-0.2-0.2l0,0l0,0l0.1,0.1l0.2-0.2l0,0l3.2-3.2L27,29.4z M23.3,32.7L23.3,32.7L23.3,32.7L23.3,32.7L23.3,32.7z";

  const PILL_BORDER_PATH =
    "M23.5,1.5L23.5,1.5c12.2,0,22,9.8,22,22v8c0,12.2-9.8,22-22,22l0,0c-12.2,0-22-9.8-22-22v-8C1.5,11.3,11.3,1.5,23.5,1.5z";

  // 8 curated projects matching the exact cadence, metadata, and visual mood
  const PROJECTS = [
    {
      slug: "/gucci",
      pageTitle: "Gucci, The Regeneration Suite",
      homeTitle: "The Regeneration Suite",
      count: 12,
      homeImg: "./assets/p1-home.jpg",
      heroImg: "./assets/p1-hero.jpg",
      h1: ["A Restorative", "& Immersive", "Experience"],
      roleTitle: "Lead Designer",
      roleDesc:
        "To celebrate 100 years of Gucci, we partnered with The Savoy to create an immersive experience that honours regeneration.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/p1-hero.jpg", bg: "#2c1f14", gap: "", alt: "The Regeneration Suite interior" },
        { img: "./assets/p1-home.jpg", bg: "#3d2311", gap: "mtl", alt: "Embroidered denim and botanical chameleon study" },
        { img: "./assets/p6-home.jpg", bg: "#3c281b", gap: "mts", alt: "Architectural walnut salon study" },
        { img: "./assets/img1.jpg", bg: "#543327", gap: "mtl", alt: "Couture editorial portrait in gilded chamber" },
        { img: "./assets/p4-hero.jpg", bg: "#c5beb4", gap: "mts", alt: "Sculptural travertine alcove detail" },
        { img: "./assets/p7-home.jpg", bg: "#77714e", gap: "mts", alt: "Botanical citrus and raw linen texture" },
        { img: "./assets/p3-hero.jpg", bg: "#a49c94", gap: "mtl", alt: "Restorative tactile study" },
        { img: "./assets/p6-hero.jpg", bg: "#2d3236", gap: "mts", alt: "Light refraction across dark stone" },
        { img: "./assets/p3-home.jpg", bg: "#5b4025", gap: "mts", alt: "Warm chiaroscuro portrait" },
        { img: "./assets/img5.jpg", bg: "#8c5732", gap: "mtl", alt: "Organic landscape contours" },
        { img: "./assets/img3.jpg", bg: "#2b211a", gap: "mts", alt: "Craftsmanship macro texture" },
        { img: "./assets/p1-hero.jpg", bg: "#312d23", gap: "mts", alt: "Evening suite ambiance" },
      ],
    },
    {
      slug: "/samsung",
      pageTitle: "Samsung, Simplicity & Tactility",
      homeTitle: "Simplicity & Tactility",
      count: 19,
      homeImg: "./assets/p2-home.jpg",
      heroImg: "./assets/p2-hero.jpg",
      h1: ["An All-New", "Experience", "On Your Wrist"],
      roleTitle: "Part of a 3 creatives team",
      roleDesc:
        "Inspiring the experience for Samsung\u2019s new smartwatch. The concept is named Spacial, striking the balance between simple and tactile.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/p2-hero.jpg", bg: "#090a0a", gap: "", alt: "Matte black and titanium circular timepieces" },
        { img: "./assets/p2-home.jpg", bg: "#c9beae", gap: "mtl", alt: "Rose-gold circular watch on travertine" },
        { img: "./assets/p5-hero.jpg", bg: "#141618", gap: "mts", alt: "Precision anodized acoustic architecture" },
        { img: "./assets/p6-hero.jpg", bg: "#0c0d0e", gap: "mts", alt: "Optical glass refraction study" },
        { img: "./assets/p4-hero.jpg", bg: "#685e50", gap: "mts", alt: "Sculptural stone tactility" },
        { img: "./assets/p2-hero.jpg", bg: "#090909", gap: "mts", alt: "Dual bezel shadow elevation" },
        { img: "./assets/p5-home.jpg", bg: "#4e4d4b", gap: "mtl", alt: "Everyday ergonomic wearability" },
        { img: "./assets/img1.jpg", bg: "#110f0d", gap: "mts", alt: "Brushed steel precision detail" },
        { img: "./assets/img4.jpg", bg: "#8c93a3", gap: "mts", alt: "Translucent glass ribbon motion study" },
        { img: "./assets/p2-home.jpg", bg: "#b5aa9c", gap: "mts", alt: "Architectural sunlight geometry" },
        { img: "./assets/p6-home.jpg", bg: "#261b14", gap: "mts", alt: "Sculpted material contrast" },
        { img: "./assets/p3-hero.jpg", bg: "#9e968e", gap: "mts", alt: "Human skin and matte texture study" },
        { img: "./assets/p5-hero.jpg", bg: "#080808", gap: "mts", alt: "Radial micro-perforation grid" },
        { img: "./assets/img3.jpg", bg: "#1a120a", gap: "mts", alt: "Rhythmic tactile keybed cadence" },
        { img: "./assets/img5.jpg", bg: "#a49b8d", gap: "mts", alt: "Organic travertine surface" },
        { img: "./assets/img2.jpg", bg: "#c9c4bc", gap: "mts", alt: "Minimal spatial silence" },
        { img: "./assets/p2-hero.jpg", bg: "#121315", gap: "mtl", alt: "Floating titanium silhouette" },
        { img: "./assets/p6-hero.jpg", bg: "#050505", gap: "mtl", alt: "Light caustic interface study" },
        { img: "./assets/p2-home.jpg", bg: "#282426", gap: "mts", alt: "Tactile wrist presence" },
      ],
    },
    {
      slug: "/rituals",
      pageTitle: "Rituals, Reimagining Loyalty",
      homeTitle: "Reimagining Loyalty",
      count: 16,
      homeImg: "./assets/p3-home.jpg",
      heroImg: "./assets/p3-hero.jpg",
      h1: ["Where Your", "Wellbeing Is Part", "Of The Journey"],
      roleTitle: "Lead Designer",
      roleDesc:
        "Redefining the loyalty experience to guide members through everyday moments of calm, mindfulness, and meaningful rituals.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/p3-hero.jpg", bg: "#b3aaa0", gap: "", alt: "Botanical cream brushstroke on warm skin" },
        { img: "./assets/p3-home.jpg", bg: "#5e3e29", gap: "mtl", alt: "Contemplative portrait in warm bronze light" },
        { img: "./assets/img5.jpg", bg: "#b9b0a1", gap: "mts", alt: "Ceramic vessels and morning botanicals" },
        { img: "./assets/p7-home.jpg", bg: "#c8bfae", gap: "mts", alt: "Sunlit citrus and raw linen ritual" },
        { img: "./assets/p4-hero.jpg", bg: "#8f867c", gap: "mtl", alt: "Quiet architectural sanctuary" },
        { img: "./assets/p1-hero.jpg", bg: "#322217", gap: "mts", alt: "Warm evening suite atmosphere" },
        { img: "./assets/p2-home.jpg", bg: "#bfb4a3", gap: "mts", alt: "Soft morning light on limestone" },
        { img: "./assets/img2.jpg", bg: "#cfc9c0", gap: "mtl", alt: "Draped natural linen stillness" },
        { img: "./assets/img5.jpg", bg: "#8f5a35", gap: "mts", alt: "Earthy desert calm" },
        { img: "./assets/p3-home.jpg", bg: "#4e3322", gap: "mts", alt: "Intimate sensory stillness" },
        { img: "./assets/p6-home.jpg", bg: "#382519", gap: "mtl", alt: "Ambient warm glow" },
        { img: "./assets/img3.jpg", bg: "#2f231b", gap: "mts", alt: "Roasted botanical aroma study" },
        { img: "./assets/p3-hero.jpg", bg: "#aba298", gap: "mts", alt: "Minimalist skin care texture" },
        { img: "./assets/img2.jpg", bg: "#d9d4cc", gap: "mtl", alt: "Daylit serene space" },
        { img: "./assets/p7-home.jpg", bg: "#b8ae9e", gap: "mts", alt: "Natural botanical pause" },
        { img: "./assets/p1-home.jpg", bg: "#2b302d", gap: "mts", alt: "Crafted organic elegance" },
      ],
    },
    {
      slug: "/moco",
      pageTitle: "Moco, Beyond The Canvas",
      homeTitle: "Beyond The Canvas",
      count: 15,
      homeImg: "./assets/img2.jpg",
      heroImg: "./assets/p4-hero.jpg",
      h1: ["Iconic Art At", "Your Fingertip"],
      roleTitle: "Lead Designer",
      roleDesc:
        "Creating a digital companion for the Modern Contemporary Museum that extends exhibition storytelling beyond physical gallery walls.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/p4-hero.jpg", bg: "#8c847b", gap: "", alt: "Carved travertine monolith in sunlit alcove" },
        { img: "./assets/img2.jpg", bg: "#d4cec5", gap: "mtl", alt: "Monochrome plaster museum installation" },
        { img: "./assets/img2.jpg", bg: "#e2ddd5", gap: "mts", alt: "Minimalist contemporary art gallery space" },
        { img: "./assets/p6-home.jpg", bg: "#3c271a", gap: "mts", alt: "Faceted crystal sculpture on dark plinth" },
        { img: "./assets/img4.jpg", bg: "#b5b9c9", gap: "mtl", alt: "Translucent digital ribbon installation" },
        { img: "./assets/p6-hero.jpg", bg: "#24272a", gap: "mts", alt: "Refracted prism light exhibition" },
        { img: "./assets/p1-home.jpg", bg: "#2d3538", gap: "mts", alt: "Living sculptural fashion art" },
        { img: "./assets/p5-hero.jpg", bg: "#171718", gap: "mtl", alt: "Kinetic fluted metal form" },
        { img: "./assets/img1.jpg", bg: "#3e271a", gap: "mts", alt: "Classical tapestry and portrait study" },
        { img: "./assets/img5.jpg", bg: "#c4bcae", gap: "mts", alt: "Organic ceramic gallery arrangement" },
        { img: "./assets/p4-hero.jpg", bg: "#797168", gap: "mtl", alt: "Architectural skylight shadow study" },
        { img: "./assets/p2-home.jpg", bg: "#c5bba9", gap: "mts", alt: "Minimalist material stillness" },
        { img: "./assets/img5.jpg", bg: "#8d5833", gap: "mts", alt: "Land art geological perspective" },
        { img: "./assets/img2.jpg", bg: "#ccc5bc", gap: "mtl", alt: "Conceptual white room archive" },
        { img: "./assets/img2.jpg", bg: "#dbd5cc", gap: "mts", alt: "Exhibition spatial rhythm" },
      ],
    },
    {
      slug: "/sennheiser",
      pageTitle: "Sennheiser, Sound Expressed In Full",
      homeTitle: "Sound Expressed In Full",
      count: 16,
      homeImg: "./assets/p5-home.jpg",
      heroImg: "./assets/p5-hero.jpg",
      h1: ["The Future Of", "Audio Expressed", "In Full"],
      roleTitle: "Lead Designer",
      roleDesc:
        "Crafting a visual language and flagship digital showcase that makes precision German acoustic engineering tangible.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/p5-hero.jpg", bg: "#0e0e0f", gap: "", alt: "Sculpted matte-black acoustic driver" },
        { img: "./assets/p5-home.jpg", bg: "#3d3f3e", gap: "mtl", alt: "Side-profile wireless acoustic portrait" },
        { img: "./assets/img3.jpg", bg: "#181008", gap: "mts", alt: "Warm acoustic grand piano resonance" },
        { img: "./assets/p2-hero.jpg", bg: "#0c0d0f", gap: "mts", alt: "Precision machined dark titanium hardware" },
        { img: "./assets/p6-hero.jpg", bg: "#1c1f22", gap: "mtl", alt: "Harmonic light dispersion over dark slate" },
        { img: "./assets/img1.jpg", bg: "#120f0d", gap: "mts", alt: "Brushed steel craft detail" },
        { img: "./assets/p5-hero.jpg", bg: "#141416", gap: "mts", alt: "Wave-form metallic acoustic ribs" },
        { img: "./assets/p4-hero.jpg", bg: "#5b554e", gap: "mtl", alt: "Architectural acoustic chamber" },
        { img: "./assets/p5-home.jpg", bg: "#2e3030", gap: "mts", alt: "Pure focus listening study" },
        { img: "./assets/img4.jpg", bg: "#9ea5b5", gap: "mts", alt: "Fluid spatial audio wave visualization" },
        { img: "./assets/p6-home.jpg", bg: "#261a12", gap: "mtl", alt: "Resonant timber studio acoustics" },
        { img: "./assets/p2-hero.jpg", bg: "#090a0c", gap: "mts", alt: "Low-key industrial silhouette" },
        { img: "./assets/img3.jpg", bg: "#23160c", gap: "mts", alt: "Intimate live studio performance" },
        { img: "./assets/img3.jpg", bg: "#1b1613", gap: "mtl", alt: "Tactile matte dark materials" },
        { img: "./assets/p5-hero.jpg", bg: "#0a0a0b", gap: "mts", alt: "Precision micro-grille detail" },
        { img: "./assets/p1-hero.jpg", bg: "#241911", gap: "mts", alt: "Private listening lounge" },
      ],
    },
    {
      slug: "/swarovski",
      pageTitle: "Swarovski, Reinventing Wonder",
      homeTitle: "Reinventing Wonder",
      count: 15,
      homeImg: "./assets/p6-home.jpg",
      heroImg: "./assets/p6-hero.jpg",
      h1: ["More Than", "Delightful", "Pieces"],
      roleTitle: "Lead Designer",
      roleDesc:
        "Reimagining Swarovski\u2019s architectural lighting and fine interiors portfolio through luminous refraction and quiet luxury.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/p6-hero.jpg", bg: "#2c1e1a", gap: "", alt: "Crystal prisms casting golden caustics on dark slate" },
        { img: "./assets/p6-home.jpg", bg: "#3b271a", gap: "mts", alt: "Illuminated faceted crystal sculpture in walnut hall" },
        { img: "./assets/img4.jpg", bg: "#b1aaa4", gap: "mts", alt: "Iridescent translucent glass ribbons" },
        { img: "./assets/p1-hero.jpg", bg: "#3a2719", gap: "mtl", alt: "Dusk architectural interior warmth" },
        { img: "./assets/p4-hero.jpg", bg: "#9b9389", gap: "mts", alt: "Monolithic stone gallery contrast" },
        { img: "./assets/p6-hero.jpg", bg: "#1d2024", gap: "mts", alt: "Precision faceted prism geometry" },
        { img: "./assets/p2-hero.jpg", bg: "#111214", gap: "mts", alt: "Specular dark metal reflection" },
        { img: "./assets/img2.jpg", bg: "#ded9d1", gap: "mtl", alt: "Sunlit gallery architecture" },
        { img: "./assets/img2.jpg", bg: "#cdc7be", gap: "mts", alt: "Minimalist sculptural curation" },
        { img: "./assets/p6-home.jpg", bg: "#342217", gap: "mtl", alt: "Signature centerpiece plinth" },
        { img: "./assets/img1.jpg", bg: "#4d443e", gap: "mts", alt: "Haute craftsmanship light study" },
        { img: "./assets/p5-hero.jpg", bg: "#171718", gap: "mts", alt: "Refined dark architectural framing" },
        { img: "./assets/img5.jpg", bg: "#bfb7aa", gap: "mts", alt: "Warm stone material pairing" },
        { img: "./assets/img1.jpg", bg: "#181310", gap: "mts", alt: "Golden specular reflection" },
        { img: "./assets/p6-hero.jpg", bg: "#040404", gap: "mtl", alt: "Interactive cursor light refraction study" },
      ],
    },
    {
      slug: "/activia",
      pageTitle: "Activia, From Nature To Culture",
      homeTitle: "From Nature To Culture",
      count: 11,
      homeImg: "./assets/p7-home.jpg",
      heroImg: "./assets/img5.jpg",
      h1: ["Welcome To", "The Culture Of", "Living Well"],
      roleTitle: "Lead Designer",
      roleDesc:
        "Where it all begins. An ecosystem that guides people towards gut health, making the journey to holistic wellness easier.",
      team: ["Done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/img5.jpg", bg: "#aba99e", gap: "", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Stoneware bowls, wild herbs, and citrus on travertine" },
        { img: "./assets/p7-home.jpg", bg: "#b8ae9e", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Hands cradling sunlit citrus on raw linen" },
        { img: "./assets/p3-hero.jpg", bg: "#b1a89e", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Pure natural botanical care" },
        { img: "./assets/p2-home.jpg", bg: "#cfc6b6", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Morning sunlight across limestone" },
        { img: "./assets/img5.jpg", bg: "#96603b", gap: "mtl", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Sculptural earth landscape" },
        { img: "./assets/img2.jpg", bg: "#d9d4cb", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Calm organic studio environment" },
        { img: "./assets/p3-home.jpg", bg: "#6c4b34", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Warm mindful portrait" },
        { img: "./assets/p1-home.jpg", bg: "#3a453f", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Vibrant botanical green contrast" },
        { img: "./assets/img5.jpg", bg: "#a49d90", gap: "mtl", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Fresh botanical still life" },
        { img: "./assets/img2.jpg", bg: "#dcd7cf", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Airy sunlit architecture" },
        { img: "./assets/p7-home.jpg", bg: "#807a61", gap: "mts", w: 1800, h: 1092, pw: 120, ph: 73, alt: "Holistic daily ritual" },
      ],
    },
    {
      slug: "/saeco",
      pageTitle: "Saeco, From Gaggio With Love",
      homeTitle: "From Gaggio With Love",
      count: 14,
      homeImg: "./assets/img3.jpg",
      heroImg: "./assets/img1.jpg",
      h1: ["Bringing Passion", "Back Into Coffee"],
      roleTitle: "Lead Designer",
      roleDesc:
        "Experience Saeco\u2019s love and respect for the perfect cup through rich storytelling bringing in Italian heritage through every detail.",
      team: ["Pitch done with", "AKQA Amsterdam"],
      gallery: [
        { img: "./assets/img1.jpg", bg: "#1c1511", gap: "", alt: "Golden espresso extraction into matte ceramic cup" },
        { img: "./assets/img3.jpg", bg: "#2c221b", gap: "mts", alt: "Dark roasted beans and bronze portafilter" },
        { img: "./assets/p1-hero.jpg", bg: "#382518", gap: "mtl", w: 1800, h: 1790, pw: 120, ph: 119, alt: "Italian salon craftsmanship ambiance" },
        { img: "./assets/img3.jpg", bg: "#18100d", gap: "mts", alt: "Warm chiaroscuro sensory atmosphere" },
        { img: "./assets/p6-home.jpg", bg: "#342318", gap: "mts", alt: "Refined walnut and dark stone materiality" },
        { img: "./assets/p4-hero.jpg", bg: "#90877d", gap: "mtl", alt: "Italian travertine heritage" },
        { img: "./assets/p5-hero.jpg", bg: "#181819", gap: "mts", w: 1800, h: 810, pw: 120, ph: 54, alt: "Precision machined Italian metalwork" },
        { img: "./assets/p2-hero.jpg", bg: "#141517", gap: "mts", alt: "Brushed steel industrial detail" },
        { img: "./assets/p3-home.jpg", bg: "#5b3d28", gap: "mts", alt: "Warm aromatic sensory portrait" },
        { img: "./assets/img1.jpg", bg: "#201712", gap: "mts", alt: "Silky crema macro pour" },
        { img: "./assets/img5.jpg", bg: "#a49c8f", gap: "mtl", alt: "Artisanal morning table setting" },
        { img: "./assets/img3.jpg", bg: "#2d241e", gap: "mts", alt: "Roasted coffee bean craft" },
        { img: "./assets/p6-hero.jpg", bg: "#202225", gap: "mts", alt: "Dark slate reflections" },
        { img: "./assets/img5.jpg", bg: "#825230", gap: "mts", alt: "Warm terracotta Italian landscape" },
      ],
    },
  ];

  // 25 tiles for the 5x5 WebGL preloader mosaic (col 0..4 x row 0..4).
  // Index 12 (center col 2, row 2) is dynamically replaced by the landing page hero/cover.
  const PRELOADER_TILES = [
    "./assets/p2-home.jpg",
    "./assets/p5-hero.jpg",
    "./assets/p3-home.jpg",
    "./assets/p6-home.jpg",
    "./assets/img5.jpg",
    "./assets/p4-hero.jpg",
    "./assets/img3.jpg",
    "./assets/p1-hero.jpg",
    "./assets/p7-home.jpg",
    "./assets/p2-hero.jpg",
    "./assets/p6-hero.jpg",
    "./assets/p3-hero.jpg",
    "./assets/p1-home.jpg", // Center tile 12
    "./assets/p5-home.jpg",
    "./assets/img1.jpg",
    "./assets/img5.jpg",
    "./assets/img2.jpg",
    "./assets/img2.jpg",
    "./assets/img3.jpg",
    "./assets/p3-home.jpg",
    "./assets/img1.jpg",
    "./assets/p2-home.jpg",
    "./assets/p6-home.jpg",
    "./assets/img4.jpg",
    "./assets/p1-hero.jpg",
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildCrossSvg() {
    return (
      '<svg viewBox="0 0 22 22">' +
      '<polygon class="st0" points="' + CROSS_COLLAPSED_H + '"></polygon>' +
      '<polygon class="st0" points="' + CROSS_COLLAPSED_V + '"></polygon>' +
      "</svg>"
    );
  }

  function buildHomeHtml() {
    const items = PROJECTS.map(
      (p) =>
        '<li>' +
        '<div class="h-title">' +
        '<a class="h-title-a" href="' + p.slug + '">' + escapeHtml(p.homeTitle) + "</a>" +
        "</div>" +
        '<div class="h-title-no exp"><div>' + p.count + "</div></div>" +
        "</li>"
    ).join("");

    const digits = PROJECTS.map((_, i) => "<div>" + (i + 1) + "</div>").join("");

    return (
      '<div class="page">' +
      '<ul id="h-title-w">' + items + "</ul>" +
      '<div id="h-cross">' +
      "<div>" + buildCrossSvg() + "</div>" +
      "<div>" + buildCrossSvg() + "</div>" +
      "<div>" + buildCrossSvg() + "</div>" +
      "</div>" +
      '<div id="h-pgn">' +
      '<div id="h-pgn-left-w"><div id="h-pgn-left">' + digits + "</div></div>" +
      '<div id="h-pgn-middle">\u2014</div>' +
      '<div id="h-pgn-right">' + PROJECTS.length + "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function buildWorkHtml(project, index) {
    const nextProject = PROJECTS[(index + 1) % PROJECTS.length];

    const h1Lines = project.h1
      .map((line) => '<span><span class="w-hero-txt-h1">' + escapeHtml(line) + "</span></span>")
      .join("");

    const teamLines = project.team
      .map((line) => '<div><div class="w-hero-txt-team">' + escapeHtml(line) + "</div></div>")
      .join("");

    const gallerySlides = project.gallery
      .map((item) => {
        const w = item.w || 1800;
        const h = item.h || 1010;
        const cls = item.gap ? ' class="w-s-' + item.gap + '"' : "";
        return (
          "<div" + cls + ' style="aspect-ratio: ' + w + "/" + h + ';">' +
          '<div style="background-color: ' + item.bg + ';"></div>' +
          '<img class="_lz" src="data:," data-src="' + item.img + '" alt="' + escapeHtml(item.alt) + '" width="' + w + '" height="' + h + '">' +
          "</div>"
        );
      })
      .join("");

    const previewThumbs = project.gallery
      .map((item) => {
        const pw = item.pw || 120;
        const ph = item.ph || 67;
        const cls = item.gap ? "w-preview w-preview-" + item.gap : "w-preview";
        return (
          '<div class="' + cls + '" style="aspect-ratio: ' + pw + "/" + ph + ';">' +
          '<div style="background-color: ' + item.bg + ';"></div>' +
          '<img class="_lz" src="data:," data-src="' + item.img + '" alt="' + escapeHtml(item.alt) + '" width="' + pw + '" height="' + ph + '">' +
          "</div>"
        );
      })
      .join("");

    return (
      '<div class="page">' +
      '<header class="w-hero">' +
      '<div class="w-hero-pgn">' +
      '<div class="w-hero-pgn-left">' + (index + 1) + "</div>" +
      '<div class="w-hero-pgn-middle">\u2014</div>' +
      '<div class="w-hero-pgn-right">' + PROJECTS.length + "</div>" +
      "</div>" +
      '<div class="w-hero-txt">' +
      '<h1 class="w-hero-txt-h1-w">' + h1Lines + "</h1>" +
      '<div class="w-hero-txt-role">' +
      '<div class="w-hero-txt-role-title"><div>' + escapeHtml(project.roleTitle) + "</div></div>" +
      '<p class="w-hero-txt-role-p">' + escapeHtml(project.roleDesc) + "</p>" +
      "</div>" +
      '<div class="w-hero-txt-team-w">' + teamLines + "</div>" +
      '<div class="w-hero-txt-scroll w-hero-scroll"><div>Scroll down</div></div>' +
      '<div class="w-hero-txt-icon w-hero-scroll">' +
      '<div class="w-hero-txt-icon-arrow"><svg viewBox="0 0 47 55"><path d="' + ARROW_PATH + '"/></svg></div>' +
      '<div class="w-hero-txt-icon-border"><svg viewBox="0 0 47 55"><path class="w-hero-txt-icon-border-path" d="' + PILL_BORDER_PATH + '"/></svg></div>' +
      "</div>" +
      "</div>" +
      "</header>" +
      '<div class="w-s">' + gallerySlides + "</div>" +
      '<footer class="w-footer">' +
      '<a class="w-footer-a" href="' + nextProject.slug + '"></a>' +
      '<div class="w-footer-link">' +
      '<div class="w-footer-exp exp"><div>0</div></div>' +
      '<div class="w-footer-link-title"><div>' + escapeHtml(nextProject.homeTitle) + "</div></div>" +
      '<div class="w-footer-link-tagline"><div>Next Project</div></div>' +
      "</div>" +
      "</footer>" +
      '<div class="w-progress _ns"></div>' +
      '<div class="w-back _ns"><a href="/">Back</a></div>' +
      '<div class="w-preview-w _ns">' + previewThumbs + "</div>" +
      '<div class="w-preview-area _ns"></div>' +
      "</div>"
    );
  }

  function buildAboutHtml() {
    const bio1 =
      "I\u2019m an Independent Interactive Designer with years of experience in building art direction and appealing web experiences.";
    const bio2 =
      "I specialize in visual design with a strong focus on interaction. I also love to illustrate elements to make each experience unique.";

    const experience = [
      { lines: ["Freelance Designer", "& Art Director"], date: "2022 \u2013 Present" },
      { lines: ["Senior Designer", "AKQA Amsterdam"], date: "2018 \u2013 2022" },
      { lines: ["Designer", "DDB Tribal Amsterdam"], date: "2016 \u2013 2018" },
      { lines: ["Designer", "Fabrique Amsterdam"], date: "2015 \u2013 2016" },
      { lines: ["Intern", "Media Monks"], date: "2014 \u2013 2015" },
    ];

    const awards = [
      { title: "Silver Webby Award", details: ["Samsung Galaxy Watch 4", "Wearable Design", "2022"] },
      { title: "Silver Webby Award", details: ["Samsung Galaxy Watch 4", "Visual Aesthetic", "& Connected Products", "2022"] },
      { title: "Rookie Of The Year", details: ["AKQA Amsterdam", "2018"] },
      { title: "FWA Of The Day", details: ["Adidas Ultraboost All Terrain", "October 9, 2017"] },
      { title: "Silver European Design Award", details: ["Great Fire Of London", "2016"] },
    ];

    const brands = [
      "Samsung", "Google", "Nike", "Sennheiser", "Gucci", "Swarovski",
      "Adidas", "Polestar", "Viktor&Rolf", "Museum Of London", "TikTok",
      "GoreTex", "Toyota", "Van Gogh Museum", "McDonald\u2019s", "Colgate",
    ];

    const contacts = [
      { label: "Email", href: "mailto:hello@studio.design", external: false },
      { label: "Twitter", href: "https://twitter.com", external: true },
      { label: "Linkedin", href: "https://www.linkedin.com", external: true },
      { label: "Instagram", href: "https://www.instagram.com", external: true },
      { label: "Behance", href: "https://www.behance.net", external: true },
    ];

    const credits = [
      { name: "Interactive Architecture", role: "Motion & WebGL Engine", href: "/" },
      { name: "Inter Typeface", role: "Typography", href: "https://rsms.me/inter/" },
    ];

    const rightExp = experience
      .map(
        (e, i) =>
          '<li class="' + (i === 0 ? "a-r-mtl" : "a-r-mtm") + '">' +
          e.lines.map((l) => '<div class="a-r-tm sfx-y"><div>' + escapeHtml(l) + "</div></div>").join("") +
          '<div class="a-r-ts sfx-y a-r-mts"><div>' + escapeHtml(e.date) + "</div></div>" +
          "</li>"
      )
      .join("");

    const rightAwards = awards
      .map(
        (a, i) =>
          '<li class="' + (i === 0 ? "a-r-mtl" : "a-r-mtm") + '">' +
          '<div class="a-r-tm sfx-y"><div>' + escapeHtml(a.title) + "</div></div>" +
          a.details
            .map((d, j) => '<div class="a-r-ts sfx-y' + (j === 0 ? " a-r-mts" : "") + '"><div>' + escapeHtml(d) + "</div></div>")
            .join("") +
          "</li>"
      )
      .join("");

    const rightBrands = brands
      .map((b) => '<li><div class="a-r-ts sfx-y"><div>' + escapeHtml(b) + "</div></div></li>")
      .join("");

    const rightContacts = contacts
      .map(
        (c) =>
          '<li><a class="a-r-ts sfx-y" href="' + c.href + '"' +
          (c.external ? ' target="_blank" rel="noopener"' : "") +
          "><div>" + escapeHtml(c.label) + "</div></a></li>"
      )
      .join("");

    const rightCredits = credits
      .map(
        (c, i) =>
          '<li class="' + (i === 0 ? "a-r-mtl" : "a-r-mtm") + '">' +
          '<a href="' + c.href + '"' + (c.href.startsWith("http") ? ' target="_blank" rel="noopener"' : "") + ">" +
          '<div class="a-r-tm sfx-y"><div>' + escapeHtml(c.name) + "</div></div>" +
          '<div class="a-r-ts a-r-mts sfx-y"><div>' + escapeHtml(c.role) + "</div></div>" +
          "</a></li>"
      )
      .join("");

    const leftExp = experience
      .map(
        (e, i) =>
          '<li class="' + (i === 0 ? "a-l-mtl" : "a-l-mtm") + '">' +
          e.lines.map((l) => '<div class="a-l-tm">' + escapeHtml(l) + "</div>").join("") +
          '<div class="a-l-ts a-l-mts">' + escapeHtml(e.date) + "</div>" +
          "</li>"
      )
      .join("");

    const leftAwards = awards
      .map(
        (a, i) =>
          '<li class="' + (i === 0 ? "a-l-mtl" : "a-l-mtm") + '">' +
          '<div class="a-l-tm">' + escapeHtml(a.title) + "</div>" +
          a.details
            .map((d, j) => '<div class="a-l-ts' + (j === 0 ? " a-l-mts" : "") + '">' + escapeHtml(d) + "</div>")
            .join("") +
          "</li>"
      )
      .join("");

    const leftBrands = brands
      .map((b) => '<li><div class="a-l-ts">' + escapeHtml(b) + "</div></li>")
      .join("");

    const leftContacts = contacts
      .map((c) => '<li><div class="a-l-ts">' + escapeHtml(c.label) + "</div></li>")
      .join("");

    const leftCredits = credits
      .map(
        (c, i) =>
          '<li class="' + (i === 0 ? "a-l-mtl" : "a-l-mtm") + '">' +
          '<div class="a-l-tm">' + escapeHtml(c.name) + "</div>" +
          '<div class="a-l-ts a-l-mts">' + escapeHtml(c.role) + "</div>" +
          "</li>"
      )
      .join("");

    return (
      '<div class="page">' +
      '<div id="a-r">' +
      '<header id="a-r-hero" class="a-r-s">' +
      "<p>" + escapeHtml(bio1) + "</p>" +
      '<p class="a-r-mtm">' + escapeHtml(bio2) + "</p>" +
      "</header>" +
      '<section id="a-r-experience" class="a-r-s">' +
      '<h2 class="sfx-y"><span>Working Experience</span></h2>' +
      '<ul class="a-r-ml">' + rightExp + "</ul>" +
      "</section>" +
      '<section id="a-r-recognition" class="a-r-s">' +
      '<h2 class="sfx-y"><span>Awards &amp; Recognition</span></h2>' +
      '<ul class="a-r-ml">' + rightAwards + "</ul>" +
      "</section>" +
      '<section id="a-r-clients" class="a-r-s">' +
      '<h2 class="sfx-y"><span>Brands I Worked With</span></h2>' +
      '<ul class="a-r-ml a-r-mtl">' + rightBrands + "</ul>" +
      "</section>" +
      '<section id="a-r-contact" class="a-r-s">' +
      '<h2 class="sfx-y"><span>Get In Touch</span></h2>' +
      '<ul class="a-r-ml a-r-mtl">' + rightContacts + "</ul>" +
      "</section>" +
      '<section id="a-r-credits" class="a-r-s">' +
      '<h2 class="sfx-y"><span>Credits</span></h2>' +
      '<ul class="a-r-ml">' + rightCredits + "</ul>" +
      "</section>" +
      "</div>" +
      '<div id="a-l-w"><div id="a-l">' +
      '<div class="a-l-s"><p>' + escapeHtml(bio1) + '</p><p class="a-l-mtm">' + escapeHtml(bio2) + "</p></div>" +
      '<div class="a-l-s"><div>Working Experience</div><ul class="a-l-ml">' + leftExp + "</ul></div>" +
      '<div class="a-l-s"><div>Awards &amp; Recognition</div><ul class="a-l-ml">' + leftAwards + "</ul></div>" +
      '<div class="a-l-s"><div>Brands I Worked With</div><ul class="a-l-ml a-l-mtl">' + leftBrands + "</ul></div>" +
      '<div class="a-l-s"><div>Get In Touch</div><ul class="a-l-ml a-l-mtl">' + leftContacts + "</ul></div>" +
      '<div class="a-l-s"><div>Credits</div><ul class="a-l-ml">' + leftCredits + "</ul></div>" +
      "</div></div>" +
      '<div id="a-lp"></div>' +
      "</div>"
    );
  }

  function buildSitePayload(initialUrl) {
    const routes = {
      "/": { page: "ho", index: 0 },
      "/about": { page: "ab", index: 0 },
    };

    const cache = {
      "/": {
        title: "Independent Designer & Art Director",
        html: buildHomeHtml(),
      },
      "/about": {
        title: "About",
        html: buildAboutHtml(),
      },
    };

    const data = {
      load: {
        preload: true,
        texL: PRELOADER_TILES.length,
        tex: PRELOADER_TILES.slice(),
      },
      "/": {
        preload: true,
        texL: PROJECTS.length,
        tex: PROJECTS.map((p) => p.homeImg),
      },
    };

    PROJECTS.forEach((p, idx) => {
      const next = PROJECTS[(idx + 1) % PROJECTS.length];
      routes[p.slug] = { page: "wo", index: idx };
      cache[p.slug] = {
        title: p.pageTitle,
        html: buildWorkHtml(p, idx),
      };
      data[p.slug] = {
        preload: true,
        texL: 2,
        tex: [p.heroImg, next.homeImg],
      };
    });

    const activeRoute = routes[initialUrl] ? initialUrl : "/";
    const initialHtml = cache[activeRoute].html;

    const body =
      '<div id="app">' +
      '<canvas id="gl"></canvas>' +
      '<main id="main">' + initialHtml + "</main>" +
      '<nav id="nav">' +
      '<div><a class="nav-a" href="/">Work</a></div>' +
      '<div><a class="nav-a" href="/about">About</a></div>' +
      "</nav>" +
      '<div id="_p"></div>' +
      '<div id="sail"></div>' +
      "</div>";

    return {
      activeRoute,
      body,
      cache,
      routes,
      data,
    };
  }

  window.SITE_DATA = {
    PROJECTS,
    PRELOADER_TILES,
    buildSitePayload,
  };
})();

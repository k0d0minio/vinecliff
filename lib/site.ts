export const site = {
  name: "Vine Cliff",
  fullName: "Vine Cliff Vineyards",
  legalName: "Vine Cliff Vineyard, owned by William Patrick Carlson",
  tagline: "An elegant country estate on the shores of Lake Erie",
  description:
    "Weekly, weekend and event rentals across a farmhouse, carriage house and barn — each over 170 years old — perched on the cliffs above Lake Erie in New York wine country.",
  phone: "+1 415-200-9142",
  phoneHref: "tel:+14152009142",
  email: "info@vinecliffvineyard.com",
  address: {
    line1: "6153 Rte. 5",
    city: "Brocton",
    region: "NY",
    postalCode: "14716",
    country: "United States",
    full: "6153 Rte. 5, Brocton, NY 14716, United States",
  },
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=6153+Rte.+5+Brocton+NY+14716",
  url: "https://www.vinecliffvineyard.com",
} as const;

export const houseRules =
  "Check-in 4 PM, check-out 11 AM. Pets welcome with a fee. Smoking outside only, with cigarette butts in the trash. No parties or functions without notice before arrival. Be respectful, no set quiet hours. Booker must be 21 or older. No days needed between stays. Booking up to 12 months ahead, late requests fine if the dates are free.";

export const defaultCancellationPolicy =
  "Cancelled less than one week before arrival: 100% charged. Less than three weeks before: 50% charged. A $1500 deposit is taken for stays of more than a week.";

export type Space = {
  id: string;
  name: string;
  kind: string;
  age: string;
  image: string;
  blurb: string;
  features: string[];
};

export const spaces: Space[] = [
  {
    id: "farmhouse-side-one",
    name: "Oliphant House",
    kind: "Weekly & weekend stays",
    age: "Built c. 1850",
    image: "/img/house.jpg",
    blurb:
      "One side of the stately Greek Revival main house: three bedrooms, sleeping five, with the porch, the lawns and views out toward the lake.",
    features: ["Sleeps 5", "3 bedrooms", "Open all year", "Wraparound porch"],
  },
  {
    id: "farmhouse-side-two",
    name: "Harris House",
    kind: "Weekly & weekend stays",
    age: "Built c. 1850",
    image: "/img/house.jpg",
    blurb:
      "The other side of the stately Greek Revival main house: four bedrooms, sleeping eight, with the porch, the lawns and views out toward the lake.",
    features: ["Sleeps 8", "4 bedrooms", "Wraparound porch", "Full country kitchen"],
  },
  {
    id: "carriage-house",
    name: "The Carriage House",
    kind: "Intimate retreats",
    age: "Built c. 1850",
    image: "/img/front-porch.jpg",
    blurb:
      "A charming, light-filled retreat tucked among the pines — perfect for couples and small parties who want quiet, character and a porch made for slow mornings.",
    features: ["Private porch", "Sleeps 7", "Wooded setting", "Steps from the cliffs"],
  },
  {
    id: "barn",
    name: "The Barn",
    kind: "Weddings & events",
    age: "Built c. 1850",
    image: "/img/full-view.jpg",
    blurb:
      "A 170-year-old barn and sweeping grounds that host weddings, reunions and celebrations against a backdrop of vineyards and Lake Erie sunsets.",
    features: ["Weddings & receptions", "Open lawns", "Vineyard backdrop", "Golden-hour ceremonies"],
  },
];

export const gallery = [
  { src: "/img/aerial-shot.jpg", alt: "Aerial view of the estate on the cliffs above Lake Erie", span: "wide" },
  { src: "/img/sunset.jpg", alt: "Golden sunset through the trees over the estate grounds" },
  { src: "/img/full-view.jpg", alt: "The farmhouse across open lawns at dusk" },
  { src: "/img/house.jpg", alt: "The historic white farmhouse and front lawn" },
  { src: "/img/front-porch.jpg", alt: "The columned front porch of the carriage house" },
  { src: "/img/vinecliff-sign.jpg", alt: "The Vine Cliff sign at the roadside at sunset", span: "wide" },
] as const;

export const nearby = [
  { name: "Chautauqua Institution", note: "Arts, music & lectures — a short drive south" },
  { name: "SUNY Fredonia", note: "Campus, performances & town life nearby" },
  { name: "Dunkirk", note: "Lakeside dining, marina and harbor" },
  { name: "Lake Erie Wine Country", note: "The largest grape-growing region east of the Rockies" },
] as const;

/** Sections of the grounds page. Billy replaces each `image` path with his own photo. */
export const groundsSections = [
  { id: "grapes", title: "The grapes", image: "/img/aerial-shot.jpg", alt: "The vineyard rows seen from above" },
  { id: "woods", title: "The woods", image: "/img/front-porch.jpg", alt: "The woods beside the carriage house" },
  { id: "trails", title: "The trails", image: "/img/sunset.jpg", alt: "A trail through the trees at sunset" },
  { id: "pond", title: "The pond", image: "/img/full-view.jpg", alt: "The pond on the estate grounds" },
  { id: "lake", title: "The lake", image: "/img/vinecliff-sign.jpg", alt: "Lake Erie below the estate" },
] as const;

/*
 * The sample catalogue and shop settings every new workspace starts with. This is the only place
 * sample services and prices are written; screens read them from the visitor's workspace.
 */
import type { Addon, Line, Service, Settings, Size, VehicleType } from "./model.ts";

export const SIZES: readonly { id: Size; label: string; hint: string; factor: number }[] = [
  { id: "small", label: "Small", hint: "Coupes and hatchbacks", factor: 1 },
  { id: "medium", label: "Medium", hint: "Sedans and small crossovers", factor: 1.1 },
  { id: "large", label: "Large", hint: "SUVs and pickups", factor: 1.25 },
  { id: "xl", label: "Extra large", hint: "Three-row SUVs and vans", factor: 1.4 },
];

export const VEHICLE_TYPES: readonly {
  id: VehicleType;
  label: string;
  size: Size;
  image: string;
}[] = [
  { id: "coupe", label: "Coupe", size: "small", image: "/demo-media/car-coupe.webp" },
  { id: "sedan", label: "Sedan", size: "medium", image: "/demo-media/car-sedan.webp" },
  { id: "suv", label: "SUV", size: "large", image: "/demo-media/car-suv.webp" },
  { id: "suv_xl", label: "Large SUV or van", size: "xl", image: "/demo-media/car-suv-xl.webp" },
  { id: "truck", label: "Pickup truck", size: "large", image: "/demo-media/car-truck.webp" },
];

const ALL: Size[] = ["small", "medium", "large", "xl"];

export const SAMPLE_SERVICES: Service[] = [
  {
    id: "exterior",
    kind: "service",
    name: "Exterior detailing",
    description: "Hand wash, wheels and arches, decontamination and a protective sealant.",
    basePrice: 110,
    minutes: 120,
    sizes: ALL,
    addonIds: ["headlights", "engine-bay"],
    includes: [],
    quoteFirst: false,
    active: true,
  },
  {
    id: "interior",
    kind: "service",
    name: "Interior detailing",
    description: "Vacuum, steam and shampoo for seats and carpets, plus trim and glass.",
    basePrice: 140,
    minutes: 180,
    sizes: ALL,
    addonIds: ["pet-hair", "odour"],
    includes: [],
    quoteFirst: false,
    active: true,
  },
  {
    id: "full",
    kind: "package",
    name: "Full detailing",
    description: "Exterior and interior detailing together, in one visit.",
    basePrice: 220,
    minutes: 270,
    sizes: ALL,
    addonIds: ["headlights", "engine-bay", "pet-hair", "odour"],
    includes: ["exterior", "interior"],
    quoteFirst: false,
    active: true,
  },
  {
    id: "maintenance",
    kind: "service",
    name: "Maintenance detailing",
    description: "A lighter wash and interior refresh for vehicles that are detailed regularly.",
    basePrice: 75,
    minutes: 90,
    sizes: ALL,
    addonIds: ["pet-hair"],
    includes: [],
    quoteFirst: false,
    active: true,
  },
  {
    id: "correction",
    kind: "service",
    name: "Paint correction",
    description: "Machine polishing that reduces swirl marks, haze and light scratches.",
    basePrice: 420,
    minutes: 480,
    sizes: ALL,
    addonIds: ["headlights"],
    includes: [],
    quoteFirst: true,
    active: true,
  },
  {
    id: "ceramic",
    kind: "service",
    name: "Ceramic coating",
    description: "Paint preparation and light polish, then a protective coating panel by panel.",
    basePrice: 780,
    minutes: 600,
    sizes: ALL,
    addonIds: ["wheel-coating", "glass-coating"],
    includes: [],
    quoteFirst: true,
    active: true,
  },
];

export const SAMPLE_ADDONS: Addon[] = [
  { id: "headlights", name: "Headlight restoration", price: 60, minutes: 45, active: true },
  { id: "engine-bay", name: "Engine bay clean", price: 45, minutes: 30, active: true },
  { id: "pet-hair", name: "Pet hair removal", price: 40, minutes: 45, active: true },
  { id: "odour", name: "Odour treatment", price: 55, minutes: 45, active: true },
  { id: "wheel-coating", name: "Wheel coating", price: 120, minutes: 90, active: true },
  { id: "glass-coating", name: "Glass coating", price: 80, minutes: 60, active: true },
];

const weekday = { closed: false, open: 8 * 60, close: 18 * 60 };
export const SAMPLE_SETTINGS: Omit<Settings, "timezone"> = {
  workspaceName: "Detailing Demo",
  currency: "USD",
  hours: [
    { closed: false, open: 9 * 60, close: 15 * 60 },
    weekday,
    weekday,
    weekday,
    weekday,
    weekday,
    { closed: false, open: 9 * 60, close: 16 * 60 },
  ],
  slotStep: 30,
  bufferMinutes: 15,
  capacity: 2,
  minNoticeHours: 4,
  maxDaysAhead: 45,
  holdRequests: true,
  quoteValidDays: 14,
  repeatServiceDays: 90,
  channels: { email: true, sms: true, whatsapp: true },
};

export const SAMPLE_PHOTOS = [
  { id: "sample-1", src: "/demo-media/sample-1.webp", name: "Sample photo: door and front wheel" },
  { id: "sample-2", src: "/demo-media/sample-2.webp", name: "Sample photo: rear wheel and side" },
  { id: "sample-3", src: "/demo-media/sample-3.webp", name: "Sample photo: rear light and paint" },
];

/** Price of a service for one vehicle size, rounded to the nearest 5. */
export function priceFor(service: Pick<Service, "basePrice">, size: Size): number {
  const factor = SIZES.find((s) => s.id === size)?.factor ?? 1;
  return factor === 1 ? service.basePrice : Math.round((service.basePrice * factor) / 5) * 5;
}

type Catalogue = { services: Service[]; addons: Addon[] };

/**
 * The priced lines for a selection. The form uses it for the live total and the server uses it
 * again on submission. Unknown, switched-off and duplicate choices are dropped, as is a service a
 * chosen package already covers and an add-on that belongs to none of the services.
 */
export function buildLines(
  { services, addons }: Catalogue,
  size: Size,
  serviceIds: readonly string[],
  addonIds: readonly string[],
): Omit<Line, "id">[] {
  const wanted = services.filter(
    (s) => s.active && s.sizes.includes(size) && serviceIds.includes(s.id),
  );
  const covered = new Set(wanted.flatMap((s) => s.includes));
  const chosen = wanted.filter((s) => !covered.has(s.id));
  const offered = new Set(chosen.flatMap((s) => s.addonIds));
  return [
    ...chosen.map((s) => ({
      kind: "service" as const,
      refId: s.id,
      name: s.name,
      price: priceFor(s, size),
      minutes: s.minutes,
    })),
    ...addons
      .filter((a) => a.active && offered.has(a.id) && addonIds.includes(a.id))
      .map((a) => ({
        kind: "addon" as const,
        refId: a.id,
        name: a.name,
        price: a.price,
        minutes: a.minutes,
      })),
  ];
}

export const sumPrice = (lines: readonly Pick<Line, "price">[]) =>
  lines.reduce((total, line) => total + line.price, 0);
export const sumMinutes = (lines: readonly Pick<Line, "minutes">[]) =>
  lines.reduce((total, line) => total + line.minutes, 0);

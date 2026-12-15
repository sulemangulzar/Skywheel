export const business = {
  name: "SkyWheel Gujrat",
  address: "OPF Colony, Gujrat",
  phone: "053-3707340",
  phoneHref: "tel:+92533707340",
  // Public click-to-chat destination; NEXT_PUBLIC_WHATSAPP_NUMBER no longer controls it.
  whatsappNumber: "923186807809",
  instagramHandle: "skywheeelgujrat",
  instagramUrl: "https://www.instagram.com/skywheeelgujrat/",
  facebookUrl: "https://www.facebook.com/share/1DVZ8pHZxL/",
  tiktokUrl: "https://www.tiktok.com/@skywheelgujrat",
  mapsUrl: "https://maps.app.goo.gl/CKQkS9CtSzn4zNih6",
} as const;

export const serviceGroups = [
  {
    id: "car-care",
    label: "01 / In the workshop",
    title: "Care for your car.",
    description: "From a fresh wash to the next oil change. Everyday car care, here in Gujrat.",
    services: ["Car wash", "Oil change & filters", "Tyres", "Mechanic services"],
  },
  {
    id: "power-solutions",
    label: "02 / Beyond the drive",
    title: "Power for the everyday.",
    description: "Batteries and backup power. Talk to the team about the right setup for your needs.",
    services: ["Car batteries", "UPS", "Lithium batteries", "Inverters"],
  },
] as const;

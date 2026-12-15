export type Category = 'oils' | 'tyres' | 'wheels' | 'accessories';

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  oldPrice?: number;
  size: string;
  description: string;
  badge?: string;
  inStock: boolean;
  specs: Record<string, string>;
  rating: number;
  reviews: number;
  unit: 'tyre' | 'set' | 'kit';
  finish?: 'silver' | 'graphite' | 'bronze';
  spokes?: number;
  images?: string[];
};

export const categories: { slug: Category; name: string; description: string }[] = [
  { slug: 'oils', name: 'Oils', description: 'Synthetic and semi-synthetic engine oils for reliable protection and smooth performance.' },
  { slug: 'tyres', name: 'Tyres', description: 'A better connection to the road. Everyday comfort, confident touring, and performance-minded tyres.' },
  { slug: 'accessories', name: 'Accessories', description: 'Small details. A complete setup. Thoughtful essentials for your wheels and the road ahead.' },
];

// Illustrative catalog: prices, stock, and fitment must be confirmed before purchase.
// No customer reviews have been collected; rating and reviews intentionally remain zero.
export const products: Product[] = [
  {
    id: 'tyre-001', slug: 'yokohama-bluearth-es32-185-65-r15', name: 'BluEarth ES32', brand: 'Yokohama', category: 'tyres',
    price: 24500, oldPrice: 27000, size: '185/65 R15', unit: 'tyre', badge: 'Everyday essential', inStock: true,
    description: 'A considered everyday tyre for compact cars and city commutes. The BluEarth ES32 balances a comfortable ride with an easygoing feel on longer journeys. Confirm the load and speed rating against your vehicle handbook before ordering.',
    specs: { Width: '185 mm', 'Aspect ratio': '65', 'Rim diameter': '15 inches', 'Load / speed index': '88H', Construction: 'Radial, tubeless', Application: 'Passenger car', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-002', slug: 'michelin-primacy-4-205-55-r16', name: 'Primacy 4', brand: 'Michelin', category: 'tyres',
    price: 42500, size: '205/55 R16', unit: 'tyre', badge: 'Touring pick', inStock: true,
    description: 'A premium touring option for drivers who value a calm, composed daily drive. Sized for a wide range of sedans, with a road-focused tread design. Check your vehicle specification and tyre production date with the team before purchase.',
    specs: { Width: '205 mm', 'Aspect ratio': '55', 'Rim diameter': '16 inches', 'Load / speed index': '91V', Construction: 'Radial, tubeless', Application: 'Passenger car', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-003', slug: 'continental-ultracontact-uc6-215-55-r17', name: 'UltraContact UC6', brand: 'Continental', category: 'tyres',
    price: 38500, size: '215/55 R17', unit: 'tyre', inStock: true,
    description: 'A road-oriented touring tyre for modern sedans. A balanced choice for the weekday commute and the occasional open-road escape. Vehicle fitment, load rating, and current availability should be confirmed before ordering.',
    specs: { Width: '215 mm', 'Aspect ratio': '55', 'Rim diameter': '17 inches', 'Load / speed index': '94V', Construction: 'Radial, tubeless', Application: 'Sedan', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-004', slug: 'bridgestone-turanza-t005-195-65-r15', name: 'Turanza T005', brand: 'Bridgestone', category: 'tyres',
    price: 29500, size: '195/65 R15', unit: 'tyre', inStock: true,
    description: 'A touring-focused tyre with an understated road tread, suited to everyday driving. This 15-inch size offers a generous sidewall for a composed ride. Always match the specification to your vehicle manufacturer’s recommendations.',
    specs: { Width: '195 mm', 'Aspect ratio': '65', 'Rim diameter': '15 inches', 'Load / speed index': '91V', Construction: 'Radial, tubeless', Application: 'Passenger car', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-005', slug: 'dunlop-sp-touring-r1-175-70-r13', name: 'SP Touring R1', brand: 'Dunlop', category: 'tyres',
    price: 16500, size: '175/70 R13', unit: 'tyre', badge: 'Compact favourite', inStock: true,
    description: 'A straightforward touring tyre for smaller cars and daily city driving. The high-profile 13-inch format is a practical choice where comfort comes first. Confirm clearance and approved tyre size for your specific model.',
    specs: { Width: '175 mm', 'Aspect ratio': '70', 'Rim diameter': '13 inches', 'Load / speed index': '82T', Construction: 'Radial, tubeless', Application: 'Compact car', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-006', slug: 'hankook-kinergy-eco2-185-60-r15', name: 'Kinergy Eco2', brand: 'Hankook', category: 'tyres',
    price: 22500, size: '185/60 R15', unit: 'tyre', inStock: true,
    description: 'An everyday road tyre in a versatile compact-car size. Designed around the needs of daily motoring, the Kinergy Eco2 makes a useful starting point for a fresh set. Confirm the exact specification with your installer.',
    specs: { Width: '185 mm', 'Aspect ratio': '60', 'Rim diameter': '15 inches', 'Load / speed index': '84H', Construction: 'Radial, tubeless', Application: 'Compact car', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-007', slug: 'pirelli-cinturato-p7-225-45-r17', name: 'Cinturato P7', brand: 'Pirelli', category: 'tyres',
    price: 46000, size: '225/45 R17', unit: 'tyre', badge: 'Sport touring', inStock: true,
    description: 'A lower-profile touring option for a more connected road feel. The 225-section format complements an appropriately matched 17-inch wheel. This sample listing is for a conventional tyre, not a run-flat version.',
    specs: { Width: '225 mm', 'Aspect ratio': '45', 'Rim diameter': '17 inches', 'Load / speed index': '91W', Construction: 'Radial, tubeless', Application: 'Sport sedan', 'Run-flat': 'No', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'tyre-008', slug: 'yokohama-geolandar-g015-265-65-r17', name: 'Geolandar A/T G015', brand: 'Yokohama', category: 'tyres',
    price: 58500, size: '265/65 R17', unit: 'tyre', badge: 'All-terrain', inStock: false,
    description: 'An all-terrain option for appropriately equipped SUVs and pickups. A more substantial tread pattern gives this setup its purposeful character. Confirm axle loads, clearance, and the exact tyre specification before fitting.',
    specs: { Width: '265 mm', 'Aspect ratio': '65', 'Rim diameter': '17 inches', 'Load / speed index': '112H', Construction: 'Radial, tubeless', Application: 'SUV / pickup', 'Sold as': 'One tyre' }, rating: 0, reviews: 0,
  },
  {
    id: 'wheel-001', slug: 'skywheel-split-six-17-graphite', name: 'Split Six / 17', brand: 'Skywheel', category: 'wheels',
    price: 128000, oldPrice: 140000, size: '17 × 7.5J', unit: 'set', badge: 'Studio selection', inStock: true, finish: 'graphite', spokes: 6,
    description: 'Six paired spokes, a recessed centre, and a quietly confident graphite finish. A set of four sample alloy wheels for a clean, purposeful stance. PCD, offset, centre bore, and brake clearance must all be checked before fitting.',
    specs: { Diameter: '17 inches', Width: '7.5J', PCD: '5 × 114.3', Offset: 'ET40', 'Centre bore': '73.1 mm', Finish: 'Satin graphite', Material: 'Cast aluminium', 'Sold as': 'Set of 4 wheels; tyres not included' }, rating: 0, reviews: 0,
  },
  {
    id: 'wheel-002', slug: 'skywheel-mesh-18-silver', name: 'Mesh / 18', brand: 'Skywheel', category: 'wheels',
    price: 168000, size: '18 × 8J', unit: 'set', inStock: true, finish: 'silver', spokes: 10,
    description: 'Fine, paired spokes and a machined-silver look bring a classic motorsport influence to a contemporary 18-inch profile. This illustrative set includes four wheels only. Professional fitment verification is essential.',
    specs: { Diameter: '18 inches', Width: '8J', PCD: '5 × 114.3', Offset: 'ET38', 'Centre bore': '73.1 mm', Finish: 'Machined silver', Material: 'Cast aluminium', 'Sold as': 'Set of 4 wheels; tyres not included' }, rating: 0, reviews: 0,
  },
  {
    id: 'wheel-003', slug: 'skywheel-apex-five-16-silver', name: 'Apex Five / 16', brand: 'Skywheel', category: 'wheels',
    price: 92000, size: '16 × 7J', unit: 'set', inStock: true, finish: 'silver', spokes: 5,
    description: 'A simple five-spoke silhouette, bright silver finish, and an easy-to-clean face. The Apex Five keeps the details restrained. The listed four-lug fitment is not interchangeable with five-lug hubs; confirm all measurements.',
    specs: { Diameter: '16 inches', Width: '7J', PCD: '4 × 100', Offset: 'ET38', 'Centre bore': '67.1 mm', Finish: 'Bright silver', Material: 'Cast aluminium', 'Sold as': 'Set of 4 wheels; tyres not included' }, rating: 0, reviews: 0,
  },
  {
    id: 'wheel-004', slug: 'skywheel-rally-eight-17-bronze', name: 'Rally Eight / 17', brand: 'Skywheel', category: 'wheels',
    price: 145000, size: '17 × 8J', unit: 'set', badge: 'A different finish', inStock: true, finish: 'bronze', spokes: 8,
    description: 'A warm bronze finish and eight-spoke profile with an unmistakable rally influence. Built into this sample catalog as a more expressive alternative to silver and graphite. Check offset, hub dimensions, and brake clearance with an installer.',
    specs: { Diameter: '17 inches', Width: '8J', PCD: '5 × 114.3', Offset: 'ET35', 'Centre bore': '73.1 mm', Finish: 'Satin bronze', Material: 'Cast aluminium', 'Sold as': 'Set of 4 wheels; tyres not included' }, rating: 0, reviews: 0,
  },
  {
    id: 'wheel-005', slug: 'skywheel-touring-ten-18-graphite', name: 'Touring Ten / 18', brand: 'Skywheel', category: 'wheels',
    price: 158000, size: '18 × 8J', unit: 'set', inStock: false, finish: 'graphite', spokes: 10,
    description: 'Ten slender paired spokes give this graphite wheel an intricate, architectural face. A subtle choice for a carefully matched sedan setup. Sample availability is currently marked out of stock; no tyres or fitting hardware are included.',
    specs: { Diameter: '18 inches', Width: '8J', PCD: '5 × 112', Offset: 'ET40', 'Centre bore': '66.6 mm', Finish: 'Satin graphite', Material: 'Cast aluminium', 'Sold as': 'Set of 4 wheels; tyres not included' }, rating: 0, reviews: 0,
  },
  {
    id: 'accessory-001', slug: 'skywheel-locking-wheel-nuts-m12', name: 'Locking Wheel Nuts', brand: 'Skywheel', category: 'accessories',
    price: 6500, size: 'M12 × 1.5', unit: 'kit', badge: 'Finishing touch', inStock: true, finish: 'silver',
    description: 'A four-piece locking nut kit with a matching key, illustrated in a polished silver finish. Designed for compatible M12 × 1.5 studs and 60-degree conical wheel seats. Never substitute for a different thread pitch or seat profile.',
    specs: { Thread: 'M12 × 1.5', Seat: '60° conical', Finish: 'Chrome-look silver', Contents: '4 locking nuts + 1 key', Compatibility: 'Stud-mounted wheels only', Installation: 'Use vehicle-specified torque' }, rating: 0, reviews: 0,
  },
  {
    id: 'accessory-002', slug: 'skywheel-spline-lug-nuts-black', name: 'Spline Lug Nut Set', brand: 'Skywheel', category: 'accessories',
    price: 8500, size: 'M12 × 1.5 · 20 pcs', unit: 'set', inStock: true, finish: 'graphite',
    description: 'A complete 20-piece lug nut set with a matching spline key, shown in graphite black. A discreet finishing detail for compatible aftermarket wheels. Confirm thread, nut length, seat type, and installation torque with your fitter.',
    specs: { Thread: 'M12 × 1.5', Seat: '60° conical', Finish: 'Graphite black', Contents: '20 nuts + 1 spline key', 'Hex adapter': '19 / 21 mm', Installation: 'Hand torque; no impact tightening' }, rating: 0, reviews: 0,
  },
  {
    id: 'accessory-003', slug: 'skywheel-wheel-bolts-m14', name: 'Precision Wheel Bolts', brand: 'Skywheel', category: 'accessories',
    price: 9500, size: 'M14 × 1.5 · 20 pcs', unit: 'set', inStock: true, finish: 'silver',
    description: 'Twenty silver-finish wheel bolts for compatible bolt-mounted hubs. This sample specification uses a conical seat and a 28 mm thread length. Bolt length and seat geometry are safety-critical: verify both before ordering.',
    specs: { Thread: 'M14 × 1.5', 'Thread length': '28 mm', Seat: '60° conical', Finish: 'Silver zinc-look', Contents: '20 wheel bolts', Installation: 'Professional fitment recommended' }, rating: 0, reviews: 0,
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export const featuredProducts: Product[] = [products[0], products[1], products[8], products[13]];

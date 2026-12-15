export type GuideSection = {
  id: string;
  heading: string;
  paragraphs: string[];
  list?: string[];
};

export type Guide = {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  topic: string;
  introduction: string;
  visual: 'tyre' | 'wheel' | 'road';
  takeaway: string;
  sections: GuideSection[];
  checklist: string[];
  shopCategory: 'tyres' | 'shop';
  shopLabel: string;
};

export const guides: Guide[] = [
  {
    slug: 'understanding-tyre-sizes',
    title: 'The numbers on your sidewall, explained.',
    category: 'The essentials',
    readTime: '5 min read',
    topic: 'Understanding tyre sizes',
    excerpt: 'Width, profile, diameter. Learn to read a tyre size—and the important details that come after it.',
    introduction: 'A tyre’s sidewall looks like a technical shorthand because it is. Once you separate dimensions from ratings, it becomes a useful starting point for choosing a replacement. The final reference, though, is your vehicle’s approved specification—not simply the tyre already fitted.',
    visual: 'tyre',
    takeaway: 'A matching diameter is only one part of a correct fit. Size, load capacity, speed rating and the vehicle’s requirements all need to agree.',
    sections: [
      {
        id: 'read-the-size',
        heading: 'Read the size, one part at a time.',
        paragraphs: [
          'Take 205/55 R16 as an example. The 205 is the nominal section width in millimetres, measured across the tyre’s sidewalls rather than just its tread. Actual dimensions can vary with the tyre design and the approved wheel width used.',
          'The 55 is an aspect ratio: the nominal sidewall height is 55% of the section width. In this example, that is about 113 mm. It is not a height of 55 mm, and the same aspect ratio on a wider tyre produces a taller sidewall.',
          'R describes radial construction; it does not stand for radius. The 16 is the wheel’s nominal bead-seat diameter in inches. A 16-inch tyre must be paired with the correct 16-inch wheel, but the wheel width and the rest of the fitment still need checking.',
        ],
      },
      {
        id: 'load-and-speed',
        heading: 'The small characters carry weight.',
        paragraphs: [
          'A marking such as 91V follows the size. The number is a load index, which maps to a load capacity in a standard table; it is not a weight in kilograms. The letter is the speed rating, describing a tyre’s tested speed capability under specified conditions. It is never permission to exceed a road’s speed limit.',
          'Use the load index and speed rating required by the vehicle manufacturer. A visually identical tyre can have a different service description. Do not choose a lower rating on the assumption that you drive slowly or usually travel alone; any permitted exception needs vehicle-specific guidance and must comply with local rules.',
          'XL or Extra Load identifies a reinforced load category with its own pressure/load relationship. It does not mean puncture-proof, and it does not make the sidewall maximum pressure the right pressure for your car.',
        ],
      },
      {
        id: 'vehicle-first',
        heading: 'Start with the vehicle, not a guess.',
        paragraphs: [
          'Check the tyre placard, owner’s handbook or manufacturer’s fitment information for your exact model, year and variant. Different engines, brake packages and trim levels can require different sizes. Some vehicles intentionally use different sizes at the front and rear.',
          'Read the tyres currently fitted as a cross-check, not as proof of approval. A previous owner may have changed the wheels or selected an unsuitable replacement. If the documents and fitted tyres disagree, have a qualified installer resolve the difference before ordering.',
        ],
        list: [
          'Record the full size and required load and speed ratings for each axle.',
          'Check whether run-flat construction or another specific tyre requirement applies.',
          'Confirm the wheel width is within the tyre manufacturer’s approved range.',
        ],
      },
      {
        id: 'changing-size',
        heading: 'A different size changes more than the look.',
        paragraphs: [
          'Increasing wheel diameter usually calls for a different tyre profile to keep the overall rolling size within an approved range. Overall diameter affects speedometer behaviour, gearing and clearance; front-to-rear differences can also matter to all-wheel-drive systems.',
          'A size calculator can compare nominal dimensions, but it cannot approve a conversion. It does not know your axle loads, brake clearance, suspension travel or manufacturer limits. Even two tyres with similar overall diameters may not be interchangeable. Use an approved alternative size or obtain a professional, vehicle-specific assessment.',
        ],
      },
      {
        id: 'ordering',
        heading: 'Turn the code into a confident order.',
        paragraphs: [
          'Send your installer the vehicle details, the approved tyre specification and the wheel details if they are not original. Confirm the exact product’s ratings and construction, rather than relying on a listing photograph.',
          'After installation, set cold pressures using the vehicle placard or handbook for the relevant load and approved setup. The pressure moulded into a tyre’s sidewall is not the vehicle’s recommended operating pressure. For a modified setup without a listed pressure, get appropriate vehicle and tyre manufacturer guidance.',
        ],
      },
    ],
    checklist: [
      'Approved size checked for both axles.',
      'Load index, speed rating and construction confirmed.',
      'Wheel compatibility verified—not just diameter.',
      'Correct cold pressures identified before fitting.',
    ],
    shopCategory: 'tyres',
    shopLabel: 'Explore tyres',
  },
  {
    slug: 'choosing-alloy-wheels',
    title: 'A better stance starts with the right fit.',
    category: 'Fitment & form',
    readTime: '5 min read',
    topic: 'Choosing alloy wheels',
    excerpt: 'Look beyond the finish. A considered guide to width, offset, bolt patterns and the clearances that matter.',
    introduction: 'The best wheel choice feels deliberate: a design you like, a tyre that suits your driving and a fitment that works with the car. Start with the engineering constraints. The finish and spoke pattern can follow.',
    visual: 'wheel',
    takeaway: 'A wheel that bolts on is not necessarily a wheel that fits. Clearance, load capacity, tyre compatibility and correct hardware are equally important.',
    sections: [
      {
        id: 'establish-fitment',
        heading: 'Build a fitment brief first.',
        paragraphs: [
          'Identify your exact vehicle model, year, variant and brake package, then record its approved wheel and tyre specifications. Note any suspension or brake modifications. A wheel recommended for another car with the same badge may not clear your brakes or carry the required load.',
          'Diameter is only the opening question. Wheel width, bolt pattern, offset, centre bore and load rating all need to be suitable. Ask for documented application information from the wheel supplier and have the proposed combination checked by a qualified installer.',
        ],
        list: [
          'Vehicle and axle requirements, including any staggered front/rear fitment.',
          'Wheel diameter, width, bolt pattern, offset and centre bore.',
          'Wheel load rating, compatible tyres and appropriate fitting hardware.',
        ],
      },
      {
        id: 'diameter-and-width',
        heading: 'Choose the tyre and wheel together.',
        paragraphs: [
          'In a marking such as 17 × 7.5J, 17 is the nominal bead-seat diameter in inches and 7.5 is the width between the bead seats, also in inches. J describes the rim flange profile; it is not an extra width measurement.',
          'The tyre must have the matching rim diameter and be approved for that wheel width. A wider wheel does not automatically produce more useful grip. The tyre, road conditions, alignment and vehicle setup all influence the result.',
          'A larger wheel with a lower-profile tyre can change steering feel and leave less sidewall available to cushion impacts. Consider the roads you actually use, not just the parked view. Keep the rolling size within the vehicle’s approved requirements rather than relying on a universal percentage rule.',
        ],
      },
      {
        id: 'offset-and-clearance',
        heading: 'Offset decides where the wheel sits.',
        paragraphs: [
          'Offset, often marked ET, is the distance in millimetres from the wheel’s centreline to its hub-mounting face. Positive offset places that mounting face towards the outside face of the wheel. With width unchanged, a higher positive offset moves the wheel further inboard; a lower offset moves it outward.',
          'Changing width as well as offset moves both inner and outer edges, so an ET number alone cannot tell you whether a wheel clears. Spoke shape also affects brake-caliper clearance, even between wheels with identical headline dimensions.',
          'Fitment needs clearance from suspension, brakes and bodywork throughout steering and suspension movement—not only while parked with the wheels straight. Avoid treating spacers as a casual fix: they alter effective offset and hardware requirements and need a properly assessed, legally compliant application.',
        ],
      },
      {
        id: 'hub-and-hardware',
        heading: 'The hidden details are not optional.',
        paragraphs: [
          'A pattern such as 5 × 114.3 means five fasteners arranged on a pitch circle 114.3 mm in diameter. The count and pitch circle must match the approved application. A near match is not a match; never force hardware into place.',
          'The centre bore must suit the hub. Some approved aftermarket applications use correctly specified hub-centric rings for a larger bore, but a ring cannot correct the wrong bolt pattern or offset. Do not assume a smaller bore can simply be made to fit.',
          'Nuts or bolts need the correct thread, seat shape, length and engagement. Original hardware may not suit an aftermarket wheel. Confirm wheel load capacity for the vehicle’s axle requirements and compatibility with tyre-pressure sensors where fitted.',
        ],
      },
      {
        id: 'fitting-and-finish',
        heading: 'Finish with a proper installation.',
        paragraphs: [
          'Have the installer verify the supplied specification and test-fit before the tyres are mounted. They should check the mounting surfaces, fastener seating, brake clearance and the complete wheel-and-tyre combination. Static clearance alone is not the whole assessment.',
          'Final tightening must use the specified torque and procedure for the vehicle and approved wheel/hardware combination, with a calibrated torque wrench. There is no universal torque value. Follow the supplier’s instructions for any follow-up fastener check, and use the appropriate tyre pressures and sensor reset procedure.',
          'Then choose the finish you will enjoy maintaining. Use cleaning products approved for that finish, let wheels cool before washing and avoid abrasive tools. A simple spoke design can make regular cleaning easier without compromising your fitment priorities.',
        ],
      },
    ],
    checklist: [
      'Complete fitment confirmed for the exact vehicle variant.',
      'Load rating, tyre pairing and moving clearances checked.',
      'Hub fit, hardware and sensor compatibility verified.',
      'Installation torque and follow-up instructions obtained.',
    ],
    shopCategory: 'shop',
    shopLabel: 'Explore alloy wheels',
  },
  {
    slug: 'tyre-care',
    title: 'Small checks. Better journeys.',
    category: 'Everyday care',
    readTime: '5 min read',
    topic: 'Tyre care',
    excerpt: 'A practical routine for pressure, tread and wear. Know what to check—and when to stop and ask a professional.',
    introduction: 'Tyre care is less about specialist equipment and more about noticing changes early. A reliable pressure gauge, a tread-depth gauge and a few quiet minutes with the car parked safely can tell you a lot. They do not replace a professional inspection when something feels wrong.',
    visual: 'road',
    takeaway: 'Check pressures cold against the vehicle placard or handbook. Never use the maximum pressure on the tyre sidewall as your everyday target.',
    sections: [
      {
        id: 'cold-pressure',
        heading: 'Make cold pressure your starting point.',
        paragraphs: [
          'Check pressures at least monthly and before a long journey, unless your manufacturer calls for more frequent checks. Use a reliable gauge when the tyres are cold—normally after the car has been parked for at least three hours, before driving. Follow any more specific instructions in your handbook.',
          'Use the vehicle placard or handbook pressure for the tyre size and load. Front and rear targets may differ, and a fully loaded journey may need a different setting. Read the units carefully: bar, kPa and psi are not interchangeable numbers. Include the spare if fitted; a temporary spare may have its own pressure requirement.',
          'Pressure normally rises as tyres warm up. Do not bleed a hot tyre down to the cold target; recheck when cold. If a tyre looks low or has lost pressure unexpectedly, do not wait for a routine check or assume a top-up has solved the cause. Arrange an inspection and do not drive on a flat tyre.',
        ],
      },
      {
        id: 'inspect-tread',
        heading: 'Look across the whole tread.',
        paragraphs: [
          'Park on level ground, secure the car and inspect the visible tread and sidewalls. Use a tread-depth gauge in the main grooves at several points around and across each tyre. The inner shoulder is easy to miss; have a professional check areas you cannot safely see. Never crawl under an unsupported vehicle.',
          'Check the minimum tread-depth rules that apply where you drive and the tyre manufacturer’s replacement guidance. Wear bars are useful visual markers, but they are not a substitute for measuring or checking local requirements. Wet-weather performance can deteriorate before a tyre reaches the legal minimum.',
          'Look for uneven wear, cuts, cracking, bulges, exposed cords and trapped objects. Do not pull out an embedded nail at the roadside: it may be limiting an air leak. Have the tyre inspected rather than treating an apparently steady pressure as proof it is sound.',
        ],
      },
      {
        id: 'warning-signs',
        heading: 'Know when a check becomes a stop.',
        paragraphs: [
          'A bulge, exposed cords, rapid pressure loss or severe damage is not something to monitor through another journey. Stop using the affected tyre and arrange professional help. If you are moving, reduce speed smoothly, avoid abrupt inputs and stop in a safe place; use roadside assistance when a wheel change would put you at risk.',
          'New vibration, pulling or repeated pressure loss also deserves prompt investigation. Causes can include tyre damage, a bent wheel, imbalance, alignment or suspension problems. A visual check alone cannot distinguish them, particularly after a pothole or kerb impact.',
          'A tyre-pressure monitoring system is a warning aid, not a replacement for a gauge and inspection. Respond to alerts using the vehicle handbook. Reset or recalibrate only after correcting pressures and addressing faults; clearing a warning does not repair a leak.',
        ],
      },
      {
        id: 'wear-and-rotation',
        heading: 'Keep wear even, not hidden.',
        paragraphs: [
          'Rotation may help even out wear when the vehicle and tyre manufacturers permit it. Follow their pattern and interval. Directional tyres, different front and rear sizes and some vehicle setups limit what can be moved where. Do not apply a generic front-to-back rule to every car.',
          'Rotation does not cure an alignment fault, a worn suspension component or incorrect inflation. If wear is uneven, investigate the cause. Wheel balancing addresses rotating imbalance; alignment concerns wheel angles. They are different services, and one is not automatically a substitute for the other.',
          'If replacing fewer than four tyres, follow vehicle and tyre manufacturer guidance on axle placement and compatibility. All-wheel-drive vehicles can have strict limits on tread-depth or rolling-circumference differences. Have the complete set assessed before choosing a partial replacement.',
        ],
      },
      {
        id: 'age-and-repairs',
        heading: 'Tread depth is not the whole lifespan.',
        paragraphs: [
          'Rubber ages even on a lightly used car or an unused spare. Where a four-digit manufacturing date code is present, the first two digits indicate the production week and the last two the year. The full code may be on only one sidewall. It tells you when the tyre was made, not a guaranteed expiry date.',
          'Follow the vehicle and tyre manufacturers’ age-related inspection and replacement guidance. Storage, heat, use and damage all matter; a tyre with plenty of tread may still need replacing. There is no single age or mileage promise that makes every tyre safe.',
          'For punctures, a qualified repairer must assess the location, damage and whether the tyre was driven underinflated. Sidewall damage is generally not repairable, and an external plug or sealant is not proof of a permanent repair. Follow the mobility-kit or run-flat instructions where applicable and arrange a proper internal inspection.',
        ],
      },
    ],
    checklist: [
      'Cold pressures checked, including the spare if fitted.',
      'Tread measured and accessible sidewalls inspected.',
      'New vibration, damage or pressure loss investigated.',
      'Age, rotation and replacement guidance reviewed.',
    ],
    shopCategory: 'tyres',
    shopLabel: 'Explore replacement tyres',
  },
];

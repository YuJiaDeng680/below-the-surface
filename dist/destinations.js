export const interests = [
  { id: 'all', label: 'All discoveries', icon: 'compass' },
  { id: 'coral', label: 'Coral reefs', icon: 'coral' },
  { id: 'wrecks', label: 'Shipwrecks', icon: 'ship' },
  { id: 'wildlife', label: 'Marine life', icon: 'fish' },
  { id: 'photo', label: 'Photography', icon: 'camera' },
];

export const destinations = [
  {
    id: 'raja-ampat',
    name: 'Raja Ampat',
    country: 'Indonesia',
    region: 'Asia Pacific',
    water: 'Coral Triangle',
    tags: ['coral', 'wildlife', 'photo'],
    image: 'reef-hero.jpg',
    imageAlt: 'A diver above a vibrant coral garden',
    line: 'A thousand islands. A million little wonders.',
    habitat: 'Coral gardens & reef walls',
    signature: 'Reef fish, mantas & macro life',
    lens: 'Wide-angle reefs + macro details',
    style: 'Island-hopping & liveaboards',
    lat: -0.5,
    lon: 130.6,
    coordinates: '0.50° S · 130.60° E',
    story:
      'In Indonesia’s far east, reef gardens and island channels open into a ' +
      'remarkable underwater world. Raja Ampat is a place to look twice: once at the ' +
      'sweep of the reef, then again at the tiny life tucked into it.',
    observations: [
      'Coral gardens with layers of colour and texture.',
      'Reef scenes that invite both wide-angle and close-up photography.',
      'An archipelago to explore slowly, one island at a time.',
    ],
    photoNote:
      'I would begin with reef colour and the small lives sheltered among coral. Then ' +
      'I would look out into the blue for the different scale of a manta silhouette.',
    prompt: 'What tiny detail would you want to remember from this reef?',
    planning:
      'Conditions vary between sites and tides. Ask a local operator to match ' +
      'sites to your training and recent experience.',
    source: 'https://www.padi.com/diving-in/raja-ampat/',
    sourceName: 'PADI · Raja Ampat',
    photoSource:
      'https://unsplash.com/photos/a-person-swimming-over-a-colorful-coral-reef-eNIGxtOdB10',
  },
  {
    id: 'thistlegorm',
    name: 'SS Thistlegorm',
    country: 'Egypt',
    region: 'Red Sea',
    water: 'Strait of Gubal',
    tags: ['wrecks', 'photo'],
    image: 'wreck.jpg',
    imageAlt:
      'Sunlight falling across an underwater wreck, an illustrative wreck-diving photograph',
    line: 'Where history rests, and the ocean takes over.',
    habitat: 'Historic shipwreck',
    signature: 'Wartime cargo & reef life',
    lens: 'Wreck structure & ambient light',
    style: 'History beneath the surface',
    lat: 27.81,
    lon: 33.92,
    coordinates: '27.81° N · 33.92° E',
    story:
      'A wartime merchant ship now rests in the Red Sea, its story held in steel and ' +
      'cargo. The Thistlegorm brings history and the underwater world together: a ' +
      'place to observe with care and leave undisturbed.',
    observations: [
      'The outline of a ship reclaimed by the sea.',
      'Historic cargo that gives the wreck its distinctive story.',
      'A different kind of underwater landscape: lines, shadows, and steel.',
    ],
    photoNote:
      'I’m interested in the wreck as both a structure and a refuge for life. An ' +
      'exterior composition could bring the outline of the ship and the fish around ' +
      'it into the same frame.',
    prompt: 'Which part of a ship’s story would you want to learn before visiting?',
    planning:
      'This wreck requires site-specific planning. Discuss experience, conditions, ' +
      'and permitted routes with a qualified local professional. Wreck penetration ' +
      'requires specialized training.',
    source: 'https://www.padi.com/dive-site/egypt/thistlegorm-wreck/',
    sourceName: 'PADI · Thistlegorm Wreck',
    photoSource:
      'https://unsplash.com/photos/a-boat-in-the-water-with-a-lot-of-debris-TbocdciUTWA',
  },
  {
    id: 'komodo',
    name: 'Komodo',
    country: 'Indonesia',
    region: 'Asia Pacific',
    water: 'Flores Sea',
    tags: ['coral', 'wildlife'],
    image: 'manta.jpg',
    imageAlt:
      'A manta ray gliding over the seabed, an illustrative marine-life photograph',
    line: 'Big currents. Quiet moments. Extraordinary life.',
    habitat: 'Pinnacles, channels & coral reefs',
    signature: 'Manta rays, turtles & reef sharks',
    lens: 'Manta silhouettes & reef scenes',
    style: 'Wildlife-led exploration',
    lat: -8.55,
    lon: 119.6,
    coordinates: '8.55° S · 119.60° E',
    story:
      'Between rugged islands, Komodo’s underwater landscapes shift from coral ' +
      'gardens to dramatic pinnacles. Mantas, turtles, and schooling fish are part of ' +
      'its appeal, with a very different scene waiting around the next headland.',
    observations: [
      'Manta rays moving through a landscape of reefs and channels.',
      'Coral gardens and pinnacles with distinct underwater character.',
      'A park where tides shape the daily itinerary.',
    ],
    photoNote:
      'I would leave open water around a manta to show its scale and movement. Reef ' +
      'textures offer a smaller, more colourful subject when the chosen site and ' +
      'conditions allow.',
    prompt: 'If a manta passed overhead, what would you want to capture in a sentence?',
    planning:
      'Currents and conditions can change substantially across the park. Daily ' +
      'site selection should be made with an experienced local dive team.',
    source: 'https://www.padi.com/diving-in/komodo/',
    sourceName: 'PADI · Komodo',
    photoSource:
      'https://unsplash.com/photos/una-mantarraya-nadando-en-el-oceano-XqySjn3XXbw',
  },
  {
    id: 'blue-hole',
    name: 'The Great Blue Hole',
    country: 'Belize',
    region: 'Caribbean',
    water: 'Lighthouse Reef',
    tags: ['photo'],
    image: 'blue-hole.jpg',
    imageAlt:
      'An aerial view of Belize’s circular Great Blue Hole surrounded by turquoise reef',
    line: 'An ocean-blue question mark, written in limestone.',
    habitat: 'Marine sinkhole & surrounding reef',
    signature: 'Limestone formations & geology',
    lens: 'Scale, blue water & natural forms',
    style: 'Geology beneath the reef',
    lat: 17.316,
    lon: -87.534,
    coordinates: '17.32° N · 87.53° W',
    story:
      'At Lighthouse Reef, a deep circle of blue interrupts the turquoise shallows. ' +
      'The Great Blue Hole is a geological landmark, known for its submerged ' +
      'limestone formations and its place in Belize’s wider reef landscape.',
    observations: [
      'The striking contrast between the sinkhole and its reef rim.',
      'A geological story that began before the site was submerged.',
      'Lighthouse Reef’s surrounding underwater landscapes.',
    ],
    photoNote:
      'This chapter draws me through geometry: the circle, limestone forms and the ' +
      'transition into blue. The surrounding reef offers a different photographic ' +
      'subject to research separately.',
    prompt: 'What draws you more: the shape seen from above, or the geology below?',
    planning:
      'This is a specialized deep dive for appropriately trained and experienced ' +
      'divers. A local professional must assess suitability; an aerial visit offers ' +
      'another perspective.',
    source: 'https://www.padi.com/dive-site/belize/the-great-blue-hole/',
    sourceName: 'PADI · Great Blue Hole',
    photoSource:
      'https://unsplash.com/photos/a-large-blue-hole-in-the-middle-of-the-ocean-2SIegvrtKzI',
  },
  {
    id: 'cozumel',
    name: 'Cozumel',
    country: 'Mexico',
    region: 'Caribbean',
    water: 'Caribbean Sea',
    tags: ['coral', 'wildlife', 'photo'],
    image: 'turtle.jpg',
    imageAlt:
      'A sea turtle swimming above a reef, an illustrative Caribbean diving photograph',
    line: 'Let the reef set the pace.',
    habitat: 'Coral formations & reef walls',
    signature: 'Turtles, reef fish & sponges',
    lens: 'Reef portraits & colourful textures',
    style: 'Island days & reef exploration',
    lat: 20.35,
    lon: -87.07,
    coordinates: '20.35° N · 87.07° W',
    story:
      'Off Mexico’s Yucatán Peninsula, Cozumel pairs island life with a reef ' +
      'landscape of coral formations, sponges, and blue-water views. Its underwater ' +
      'scenes reward a patient eye as much as an adventurous spirit.',
    observations: [
      'Sculptural reef formations and richly textured sponges.',
      'Turtles and reef fish moving through the blue.',
      'An island base for a journal full of underwater days.',
    ],
    photoNote:
      'I would look for colour in coral and sponge textures, and patient portraits of ' +
      'reef fish. A small subject against the surrounding blue can make a quiet, ' +
      'detailed frame.',
    prompt: 'Which colours would make it into your notes after a Cozumel dive?',
    planning:
      'Many Cozumel dives are shaped by current. Work with a local operator to ' +
      'choose a route suited to the day and your experience.',
    source: 'https://www.padi.com/diving-in/cozumel/',
    sourceName: 'PADI · Cozumel',
    photoSource:
      'https://unsplash.com/photos/brown-turtle-on-body-of-water-yG17sQ9im_E',
  },
  {
    id: 'palau',
    name: 'Palau',
    country: 'Palau',
    region: 'Asia Pacific',
    water: 'Western Pacific',
    tags: ['coral', 'wrecks', 'wildlife'],
    image: 'coral.jpg',
    imageAlt:
      'A diver exploring a coral reef, an illustrative western Pacific reef photograph',
    line: 'A blue-water world with stories in every direction.',
    habitat: 'Reef walls, channels & wrecks',
    signature: 'Sharks, schooling fish & mantas',
    lens: 'Blue-water wildlife & reef vistas',
    style: 'Reefs with a side of history',
    lat: 7.15,
    lon: 134.25,
    coordinates: '7.15° N · 134.25° E',
    story:
      'Palau’s reefs and channels meet a landscape of limestone islands and open ' +
      'Pacific water. Underwater, marine life and historic wrecks offer very ' +
      'different chapters of the same island story.',
    observations: [
      'Reef walls and channels opening toward the Pacific.',
      'Schooling fish and the possibility of larger marine encounters.',
      'Historic wrecks alongside the living reef landscape.',
    ],
    photoNote:
      'I would alternate between close reef details, schooling fish in open water and ' +
      'the lines of a wreck’s exterior. Each subject gives shelter, light and scale a ' +
      'different role in the image.',
    prompt: 'Would your first Palau chapter begin with a reef or a wreck?',
    planning:
      'Reef and wreck sites have different requirements. Ask a local dive ' +
      'professional to plan around current conditions, training, and experience.',
    source: 'https://www.padi.com/diving-in/palau/',
    sourceName: 'PADI · Palau',
    photoSource:
      'https://unsplash.com/photos/a-person-scubas-in-the-water-near-a-coral-reef-lWWKcLX-xtc',
  },
  {
    id: 'nusa-penida',
    name: 'Nusa Penida',
    country: 'Indonesia',
    region: 'Asia Pacific',
    water: 'Bali · Indian Ocean',
    tags: ['coral', 'wildlife', 'photo'],
    image: 'species/bumphead-sunfish.jpg',
    imageAlt:
      'A bumphead sunfish with small cleaner fish, an illustrative species photograph',
    line: 'Follow a silhouette into the island blue.',
    habitat: 'Reefs, channels & blue water',
    signature: 'Reef mantas & seasonal sunfish',
    lens: 'Large silhouettes & negative space',
    style: 'Wildlife and changing water',
    lat: -8.75,
    lon: 115.5,
    coordinates: '8.75° S · 115.50° E',
    story:
      'Off Bali, Nusa Penida brings reef scenes and large marine encounters into the ' +
      'same island chapter. Mantas are part of its appeal; seasonal sunfish ' +
      'encounters add a very different silhouette to the blue.',
    observations: [
      'Reef manta encounters at locally selected sites.',
      'Sunfish encounters are seasonal, commonly associated with the cooler part of the year.',
      'Reef fish and coral scenes between the larger silhouettes.',
    ],
    photoNote:
      'I would research the season for mola and compose around scale, space and ' +
      'available light. A manta can also be a shallow-water subject; the animal and ' +
      'conditions matter more than my 15 m chapter line.',
    prompt:
      'Which silhouette would you hope to photograph, and what would you research before going?',
    planning:
      'Currents, water temperature and site suitability vary substantially. Plan with ' +
      'an experienced local operator within your training; an animal sighting is ' +
      'never a reason to exceed it.',
    source: 'https://www.padi.com/diving-in/indonesia/nusa-penida/',
    sourceName: 'PADI · Nusa Penida',
    photoSource:
      'https://commons.wikimedia.org/wiki/File:Mola_alexandrini_(Bump-head_Mola).jpg',
    photoCredit: 'Erik van der Goot, via Marianne Nyegaard / FishBase',
    photoLicense: 'CC BY-SA 4.0',
    photoLicenseURL: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
];

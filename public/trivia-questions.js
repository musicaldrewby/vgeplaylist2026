export const sources = {
  "cuisine": [
    "Visit Albuquerque · New Mexican cuisine",
    "https://www.visitalbuquerque.org/cuisine/"
  ],
  "food": [
    "New Mexico Tourism · Holiday cuisine",
    "https://www.newmexico.org/holidays/holiday-cuisine/"
  ],
  "recipes": [
    "Visit Albuquerque · Holiday recipes",
    "https://www.visitalbuquerque.org/restaurants/recipes/holiday-recipes/"
  ],
  "customs": [
    "New Mexico Tourism · Holiday traditions",
    "https://www.newmexico.org/holidays/"
  ],
  "lanterns": [
    "Visit Albuquerque · Luminarias",
    "https://www.visitalbuquerque.org/about-abq/culture-heritage/holiday-traditions/luminarias/"
  ],
  "ristra": [
    "Visit Albuquerque · Ristras",
    "https://www.visitalbuquerque.org/about-abq/culture-heritage/holiday-traditions/ristras/"
  ],
  "walk": [
    "Canyon Road · Christmas Eve Farolito Walk",
    "https://visitcanyonroad.com/events/farolito-walk/"
  ],
  "oldtown": [
    "City of Albuquerque · Old Town Holiday Stroll",
    "https://www.cabq.gov/artsculture/historic-old-town/old-town-holiday-stroll"
  ],
  "river": [
    "City of Albuquerque · River of Lights",
    "https://www.cabq.gov/artsculture/biopark/events/river-of-lights"
  ],
  "twinkle": [
    "City of Albuquerque · Twinkle Light Parade",
    "https://www.cabq.gov/artsculture/things-to-do/annual-events/twinkle-light-parade/twinkle-light-parade"
  ],
  "winterfest": [
    "City of Rio Rancho · Winterfest announcement",
    "https://nextdoor.com/agency-post/nm/rio-rancho/city-of-rio-rancho/celebrate-the-holiday-and-winter-season-at-rio-ranchos-annual-winterfest-525604410/"
  ],
  "bernalillo": [
    "Sandoval County Tourism · Bernalillo Christmas Parade",
    "https://seesandoval.org/events/bernalillo-nighttime-christmas-parade/"
  ],
  "bus": [
    "City of Albuquerque · Luminaria Tour",
    "https://www.cabq.gov/transit/routes-and-schedules/annual-events/about-luminaria-tour"
  ]
};

export const questions = [
  {
    "id": "nm-01",
    "topic": "christmas-chile",
    "category": "Holiday flavors",
    "prompt": "At a New Mexican restaurant, what does ordering your food “Christmas” mean?",
    "answer": "Both red and green chile",
    "distractors": [
      "Candy canes on top",
      "Extra cheese only"
    ],
    "note": "It means both chile colors on your food. You can order it any time of year!",
    "source": "cuisine"
  },
  {
    "id": "nm-02",
    "topic": "biscochito",
    "category": "Holiday flavors",
    "prompt": "Which New Mexican cookie is a Christmas favorite and our state cookie?",
    "answer": "Biscochito",
    "distractors": [
      "Ginger snap",
      "Chocolate chip cookie"
    ],
    "note": "Biscochitos are a New Mexican holiday favorite.",
    "source": "customs"
  },
  {
    "id": "nm-03",
    "topic": "biscochito",
    "category": "Holiday flavors",
    "prompt": "What sweet coating is often sprinkled on holiday biscochitos?",
    "answer": "Cinnamon and sugar",
    "distractors": [
      "Salt and pepper",
      "Cocoa and marshmallows"
    ],
    "note": "That cinnamon-sugar dusting is part of the tradition.",
    "source": "customs"
  },
  {
    "id": "nm-04",
    "topic": "biscochito",
    "category": "Holiday flavors",
    "prompt": "Which seed gives traditional biscochitos their special flavor?",
    "answer": "Anise",
    "distractors": [
      "Sunflower",
      "Pumpkin"
    ],
    "note": "Anise gives the cookie its distinctive flavor.",
    "source": "customs"
  },
  {
    "id": "nm-05",
    "topic": "tamales",
    "category": "Holiday flavors",
    "prompt": "What are many New Mexican Christmas tamales wrapped in?",
    "answer": "Corn husks",
    "distractors": [
      "Lettuce leaves",
      "Pie crust"
    ],
    "note": "The husk is the wrapper. Unwrap it before eating!",
    "source": "food"
  },
  {
    "id": "nm-06",
    "topic": "tamales",
    "category": "Holiday flavors",
    "prompt": "The masa dough in a holiday tamale is made from which grain?",
    "answer": "Corn",
    "distractors": [
      "Rice",
      "Oats"
    ],
    "note": "Masa is the corn dough around the filling.",
    "source": "food"
  },
  {
    "id": "nm-07",
    "topic": "posole",
    "category": "Holiday flavors",
    "prompt": "Which traditional holiday stew is made with big kernels of corn?",
    "answer": "Posole",
    "distractors": [
      "Chicken noodle soup",
      "Clam chowder"
    ],
    "note": "Posole is a warming holiday dish in many New Mexican homes.",
    "source": "recipes"
  },
  {
    "id": "nm-08",
    "topic": "posole",
    "category": "Holiday flavors",
    "prompt": "Hominy in a holiday bowl of posole is a kind of what?",
    "answer": "Corn",
    "distractors": [
      "Bean",
      "Pasta"
    ],
    "note": "Hominy is corn that has been specially treated.",
    "source": "cuisine"
  },
  {
    "id": "nm-09",
    "topic": "empanadas",
    "category": "Holiday flavors",
    "prompt": "Which holiday treat is a folded pastry with a sweet or savory filling?",
    "answer": "Empanada",
    "distractors": [
      "Tamale",
      "Biscochito"
    ],
    "note": "Empanadas can have fillings such as fruit or meat.",
    "source": "recipes"
  },
  {
    "id": "nm-10",
    "topic": "green-stew",
    "category": "Holiday flavors",
    "prompt": "Which pepper gives New Mexican green chile stew its name?",
    "answer": "Green chile",
    "distractors": [
      "Black pepper",
      "Red bell pepper"
    ],
    "note": "Green chile stew is another cozy holiday-table favorite.",
    "source": "food"
  },
  {
    "id": "nm-11",
    "topic": "luminarias",
    "category": "Holiday lights",
    "prompt": "What do many Albuquerque families call the glowing paper-bag lanterns at Christmas?",
    "answer": "Luminarias",
    "distractors": [
      "Piñatas",
      "Ristras"
    ],
    "note": "Farolitos is another regional name for these little lanterns.",
    "source": "customs"
  },
  {
    "id": "nm-12",
    "topic": "luminarias",
    "category": "Holiday lights",
    "prompt": "What is traditionally put in the bottom of a luminaria bag?",
    "answer": "Sand",
    "distractors": [
      "Popcorn",
      "Snow"
    ],
    "note": "Sand holds the candle and helps weigh down the bag.",
    "source": "lanterns"
  },
  {
    "id": "nm-13",
    "topic": "luminarias",
    "category": "Holiday lights",
    "prompt": "What traditionally makes a luminaria glow?",
    "answer": "A small candle",
    "distractors": [
      "A shiny rock",
      "A glow-in-the-dark cookie"
    ],
    "note": "Traditional luminarias use candles. Adults handle real flames.",
    "source": "lanterns"
  },
  {
    "id": "nm-14",
    "topic": "farolitos",
    "category": "Holiday lights",
    "prompt": "In Santa Fe, what are the Christmas paper-bag lanterns often called?",
    "answer": "Farolitos",
    "distractors": [
      "Maracas",
      "Tamales"
    ],
    "note": "Different parts of New Mexico use different names.",
    "source": "walk"
  },
  {
    "id": "nm-15",
    "topic": "ristra",
    "category": "Holiday decorations",
    "prompt": "A red chile ristra hanging by a holiday doorway is a string of what?",
    "answer": "Dried chile peppers",
    "distractors": [
      "Red candy",
      "Tiny ornaments"
    ],
    "note": "Ristras decorate New Mexican homes throughout the year, too.",
    "source": "ristra"
  },
  {
    "id": "nm-16",
    "topic": "canyon-walk",
    "category": "Around New Mexico",
    "prompt": "Which New Mexico city has the Canyon Road Farolito Walk?",
    "answer": "Santa Fe",
    "distractors": [
      "Las Cruces",
      "Roswell"
    ],
    "note": "Canyon Road glows with paper lanterns on Christmas Eve.",
    "source": "walk"
  },
  {
    "id": "nm-17",
    "topic": "canyon-walk",
    "category": "Around New Mexico",
    "prompt": "On which holiday evening is Santa Fe’s Canyon Road Farolito Walk?",
    "answer": "Christmas Eve",
    "distractors": [
      "New Year’s Eve",
      "Halloween"
    ],
    "note": "Neighbors and visitors stroll among the lights.",
    "source": "walk"
  },
  {
    "id": "nm-18",
    "topic": "oldtown",
    "category": "Old Town",
    "prompt": "What is lit during the big countdown at Old Town’s Holiday Stroll?",
    "answer": "A Christmas tree",
    "distractors": [
      "A hot-air balloon",
      "A lighthouse"
    ],
    "note": "The tree lighting is a highlight of the stroll.",
    "source": "oldtown"
  },
  {
    "id": "nm-19",
    "topic": "oldtown",
    "category": "Old Town",
    "prompt": "In which Old Town plaza is the Holiday Stroll tree lighting held?",
    "answer": "Plaza Don Luis",
    "distractors": [
      "Civic Plaza",
      "Santa Fe Plaza"
    ],
    "note": "Plaza Don Luis is in Albuquerque’s Historic Old Town.",
    "source": "oldtown"
  },
  {
    "id": "nm-20",
    "topic": "oldtown",
    "category": "Old Town",
    "prompt": "What is Albuquerque’s holiday event with an Old Town tree lighting called?",
    "answer": "Old Town Holiday Stroll",
    "distractors": [
      "Summerfest",
      "Balloon Fiesta"
    ],
    "note": "Holiday music and lights fill Old Town for the stroll.",
    "source": "oldtown"
  },
  {
    "id": "nm-21",
    "topic": "river",
    "category": "Albuquerque",
    "prompt": "Where can you walk through Albuquerque’s River of Lights?",
    "answer": "ABQ BioPark Botanic Garden",
    "distractors": [
      "The airport",
      "A baseball stadium"
    ],
    "note": "The garden becomes a holiday light display.",
    "source": "river"
  },
  {
    "id": "nm-22",
    "topic": "river",
    "category": "Albuquerque",
    "prompt": "At River of Lights, what do visitors walk among?",
    "answer": "Glowing light sculptures",
    "distractors": [
      "Floating icebergs",
      "Rows of snow forts"
    ],
    "note": "The displays include illuminated shapes and sculptures.",
    "source": "river"
  },
  {
    "id": "nm-23",
    "topic": "twinkle",
    "category": "Albuquerque",
    "prompt": "Which Albuquerque neighborhood hosts the Twinkle Light Parade?",
    "answer": "Nob Hill",
    "distractors": [
      "Old Town",
      "Uptown"
    ],
    "note": "The holiday parade travels along Central Avenue.",
    "source": "twinkle"
  },
  {
    "id": "nm-24",
    "topic": "twinkle",
    "category": "Albuquerque",
    "prompt": "The Twinkle Light Parade follows Central Avenue, part of which famous route?",
    "answer": "Route 66",
    "distractors": [
      "The Oregon Trail",
      "The Appalachian Trail"
    ],
    "note": "Nob Hill’s stretch of historic Route 66 lights up.",
    "source": "twinkle"
  },
  {
    "id": "nm-25",
    "topic": "twinkle",
    "category": "Albuquerque",
    "prompt": "Who can you see taking part in the Twinkle Light Parade?",
    "answer": "Local school and community groups",
    "distractors": [
      "Only professional athletes",
      "Only movie stars"
    ],
    "note": "Local groups help make the holiday parade shine.",
    "source": "twinkle"
  },
  {
    "id": "nm-26",
    "topic": "winterfest",
    "category": "Rio Rancho",
    "prompt": "What is Rio Rancho’s annual celebration with a holiday parade and tree lighting called?",
    "answer": "Winterfest",
    "distractors": [
      "Summerfest",
      "Harvest Fair"
    ],
    "note": "Winterfest brings the community together for the holidays.",
    "source": "winterfest"
  },
  {
    "id": "nm-27",
    "topic": "winterfest",
    "category": "Rio Rancho",
    "prompt": "Which Rio Rancho park hosts Winterfest in City Center?",
    "answer": "Campus Park",
    "distractors": [
      "A Park Above",
      "Cabezon Park"
    ],
    "note": "Campus Park hosts the holiday festivities.",
    "source": "winterfest"
  },
  {
    "id": "nm-28",
    "topic": "bus-tour",
    "category": "Albuquerque",
    "prompt": "What do families ride on ABQ RIDE’s Christmas Eve Luminaria Tour?",
    "answer": "City buses",
    "distractors": [
      "Sleighs pulled by reindeer",
      "Boats"
    ],
    "note": "The buses tour neighborhoods glowing with luminarias.",
    "source": "bus"
  },
  {
    "id": "nm-29",
    "topic": "bernalillo",
    "category": "Bernalillo",
    "prompt": "Bernalillo’s Christmas parade is known for happening at what time of day?",
    "answer": "Nighttime",
    "distractors": [
      "Sunrise",
      "Noon"
    ],
    "note": "The parade’s holiday lights shine after dark.",
    "source": "bernalillo"
  },
  {
    "id": "nm-30",
    "topic": "bernalillo",
    "category": "Bernalillo",
    "prompt": "Along which street has Bernalillo’s Nighttime Christmas Parade traveled?",
    "answer": "Camino del Pueblo",
    "distractors": [
      "Central Avenue",
      "Canyon Road"
    ],
    "note": "Camino del Pueblo is part of Bernalillo’s parade tradition.",
    "source": "bernalillo"
  }
];

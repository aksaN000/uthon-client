export type Photo = {
  src: string;
  alt: string;
  caption: string;
  author: string;
  license: string;
  source: string;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const PHOTOS = {
  volunteersWalking: {
    src: "/photos/volunteers-walking.jpg",
    alt: "Volunteers in yellow t-shirts walking along a busy Chattogram road",
    caption: "Volunteers heading out on a hot-weather water drive",
    author: "IqbalHossain",
    license: "CC BY-SA 4.0",
    source: commons("Water_distribution_by_Volunteer_for_Bangladesh_05.jpg"),
  },
  waterForRickshawPullers: {
    src: "/photos/water-for-rickshaw-pullers.jpg",
    alt: "A volunteer hands a bottle of water to a rickshaw puller in traffic",
    caption: "Cold water for rickshaw pullers during a heatwave",
    author: "IqbalHossain",
    license: "CC BY-SA 4.0",
    source: commons("Water_distribution_by_Volunteer_for_Bangladesh_01.jpg"),
  },
  letsDoItCleanup: {
    src: "/photos/lets-do-it-cleanup.jpg",
    alt: "Volunteers with rakes and spades clearing a rubbish heap",
    caption: "Let's Do It! Bangladesh cleanup day",
    author: "Let's Do It! World",
    license: "CC BY-SA 4.0",
    source: commons("Let's_Do_It!_Bangladesh_2012.jpg"),
  },
  stMartinsCleanup: {
    src: "/photos/st-martins-cleanup.jpg",
    alt: "Volunteers in gloves and caps filling a sack with plastic waste",
    caption: "Plastic cleanup on Saint Martin's Island",
    author: "Press Information Department",
    license: "Public domain",
    source: commons("Saint_Martin's_Island_Cleanup_Drive_By_Ministry_Of_Environment_2025-02-12_(PID-0003540).jpg"),
  },
  plantationRally: {
    src: "/photos/plantation-rally.jpg",
    alt: "College students marching with a tree plantation campaign banner",
    caption: "Students launching a tree plantation drive in Mymensingh",
    author: "Anup Sadi",
    license: "CC BY-SA 4.0",
    source: commons("Syed_Nazrul_College_Tree_Plantation_Rally.JPG"),
  },
  newTrees: {
    src: "/photos/new-trees.jpg",
    alt: "Rows of young trees planted along a lakeside",
    caption: "Young trees around Alta Dighi lake",
    author: "Khandakar Muntasir",
    license: "CC BY-SA 4.0",
    source: commons("Newly_Planted_Trees_surrounding_the_Alta_Dighi_lake.jpg"),
  },
  feniFlood: {
    src: "/photos/feni-flood.jpg",
    alt: "A rescue boat carrying people through a flooded street",
    caption: "Rescue boat during the 2024 floods",
    author: "Iftakharul Islam Munna",
    license: "CC BY-SA 4.0",
    source: commons("ডুবন্ত_শতবর্ষ_পুরনো_লাল_বিল্ডিং.jpg"),
  },
} satisfies Record<string, Photo>;

export const GALLERY: Photo[] = [
  PHOTOS.feniFlood,
  PHOTOS.letsDoItCleanup,
  PHOTOS.waterForRickshawPullers,
  PHOTOS.plantationRally,
  PHOTOS.stMartinsCleanup,
  PHOTOS.newTrees,
];

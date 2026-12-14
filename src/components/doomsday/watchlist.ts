export const filmSite = "https://movies.disney.com/avengers-doomsday";

export const watchlist = [
  ["loki-1", "Loki Season 1", 2021, "Series", "The TVA", "Meet the Time Variance Authority and see what happens when Loki steps outside his assigned timeline."],
  ["wandavision", "WandaVision", 2021, "Series", "The Scarlet Witch", "Wanda’s grief reshapes Westview and sets up her choices in Multiverse of Madness."],
  ["no-way-home", "Spider-Man: No Way Home", 2021, "Film", "The multiverse", "A spell brings people from other universes into Peter Parker’s world and makes the cost of crossover personal."],
  ["multiverse-of-madness", "Doctor Strange in the Multiverse of Madness", 2022, "Film", "Incursions", "Learn what an incursion is and why crossing into another universe can put both worlds at risk."],
  ["loki-2", "Loki Season 2", 2023, "Series", "The branching timelines", "Return to the TVA as Loki faces a choice about the survival of the branching timelines."],
  ["the-marvels", "The Marvels", 2023, "Film", "A parallel universe", "Follow Carol, Monica and Kamala through a crisis involving jump points. Stay for the mid-credits scene."],
  ["deadpool-wolverine", "Deadpool & Wolverine", 2024, "Film", "Mutants and the TVA", "The TVA, the Void and the legacy of the X-Men films collide in one story."],
  ["thunderbolts", "Thunderbolts*", 2025, "Film", "A new team", "Meet the team that forms around Yelena and Bucky. The credits scene is especially relevant to this watchlist."],
  ["first-steps", "The Fantastic Four: First Steps", 2025, "Film", "The Fantastic Four", "Meet Marvel’s First Family in their own retro-futurist universe. Watch the mid-credits scene."],
  ["shang-chi", "Shang-Chi and the Legend of the Ten Rings", 2021, "Film", "The Ten Rings", "Get to know Shang-Chi and the mysterious rings he inherits."],
  ["eternals", "Eternals", 2021, "Film", "The Celestials", "Learn the origin of the Celestial that becomes part of the story in Brave New World."],
  ["wakanda-forever", "Black Panther: Wakanda Forever", 2022, "Film", "Wakanda and Talokan", "See Shuri take on a new role, and meet Namor and the underwater nation he leads."],
  ["quantumania", "Ant-Man and the Wasp: Quantumania", 2023, "Film", "The Quantum Realm", "Revisit Scott Lang’s family and see how the Quantum Realm connects with the MCU’s wider timeline story."],
  ["brave-new-world", "Captain America: Brave New World", 2025, "Film", "Sam Wilson", "Catch up with Sam Wilson as Captain America and see how the events of Eternals affect Earth."],
] as const;

export const phases = [
  { id: "essential", label: "Essential", title: "The essential watchlist", entries: watchlist.slice(0, 9) },
  { id: "supporting", label: "Supporting", title: "The bigger picture", entries: watchlist.slice(9) },
] as const;


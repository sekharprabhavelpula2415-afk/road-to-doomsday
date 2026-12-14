import type { Metadata } from "next";
import Doomsday from "@/components/doomsday/Doomsday";

export const metadata: Metadata = {
  title: { absolute: "Road to Doomsday | A Marvel Fan Watch Guide" },
  description: "A spoiler-light, 14-title Marvel watch guide before Avengers: Doomsday.",
};

export default function Home() {
  return <Doomsday />;
}

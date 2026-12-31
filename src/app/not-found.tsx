import Link from "next/link";
import { LostPlanet } from "@/components/lost-planet";
import "./not-found.css";

export default function NotFound() {
  return (
    <main className="lost">
      <h1 className="lost-title">404: page not found</h1>
      <div className="lost-code">
        <span aria-hidden="true">4</span>
        <LostPlanet />
        <span aria-hidden="true">4</span>
      </div>
      <p>This page doesn’t exist, or it wandered off while I was building something.</p>
      <nav aria-label="Where to next">
        <Link href="/">Back home</Link>
        <Link href="/projects">See the work</Link>
      </nav>
    </main>
  );
}

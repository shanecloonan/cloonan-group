"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import ShareCardItem, { type ShareCard } from "./share-card-item";
import AddBrandForm from "./add-brand-form";
import BrandLayoutPanel from "./brand-layout-panel";
import type { BrandPlacementChoice } from "@/lib/brand-listings";

export default function BrandsDisclosure({
  cards,
  choices,
}: {
  cards: ShareCard[];
  choices: BrandPlacementChoice[];
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <>
      <div
        className={`relative px-5 sm:px-8 ${open ? "pb-6 sm:pb-8" : "pb-16 sm:pb-24"}`}
      >
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex items-center gap-2 border border-brand-700 hover:border-gold/40 text-brand-300 hover:text-gold px-5 py-2.5 text-[11px] tracking-[0.12em] uppercase font-semibold transition-colors focus-visible:outline-none focus-visible:border-gold/60 focus-visible:text-gold"
          >
            {open ? "Show fewer brands" : "See more brands"}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className={open ? "px-5 sm:px-8 pb-16 sm:pb-24" : undefined}
      >
        {open ? (
          <>
            <ul className="max-w-6xl mx-auto grid grid-cols-1 items-start sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-5">
              {cards.map((card, index) => (
                <li key={card.domain} className="min-w-0">
                  <ShareCardItem card={card} index={index} />
                </li>
              ))}
            </ul>
            <BrandLayoutPanel brands={choices} />
            <AddBrandForm />
          </>
        ) : null}
      </div>
    </>
  );
}

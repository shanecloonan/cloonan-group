"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical } from "lucide-react";
import type { BrandPlacement, BrandPlacementChoice } from "@/lib/brand-listings";

type Groups = {
  top: BrandPlacementChoice[];
  more: BrandPlacementChoice[];
};

function splitGroups(brands: BrandPlacementChoice[]): Groups {
  return {
    top: brands.filter((brand) => brand.placement === "top"),
    more: brands.filter((brand) => brand.placement === "more"),
  };
}

function sameOrder(a: Groups, b: Groups) {
  return (
    a.top.map((brand) => brand.domain).join() ===
      b.top.map((brand) => brand.domain).join() &&
    a.more.map((brand) => brand.domain).join() ===
      b.more.map((brand) => brand.domain).join()
  );
}

function moveBrand(
  groups: Groups,
  domain: string,
  target: BrandPlacement,
  targetIndex: number,
): Groups {
  const source: BrandPlacement = groups.top.some((brand) => brand.domain === domain)
    ? "top"
    : "more";
  const moving = groups[source].find((brand) => brand.domain === domain);
  if (!moving) return groups;

  const next: Groups = {
    top: groups.top.filter((brand) => brand.domain !== domain),
    more: groups.more.filter((brand) => brand.domain !== domain),
  };
  const insertAt = Math.max(0, Math.min(targetIndex, next[target].length));
  next[target] = [
    ...next[target].slice(0, insertAt),
    { ...moving, placement: target },
    ...next[target].slice(insertAt),
  ];
  return next;
}

export default function BrandLayoutPanel({
  brands,
}: {
  brands: BrandPlacementChoice[];
}) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const [groups, setGroups] = useState<Groups>(() => splitGroups(brands));
  const [dragging, setDragging] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const groupsRef = useRef(groups);
  const dragDomain = useRef<string | null>(null);
  const startGroups = useRef<Groups>(groups);

  useEffect(() => {
    if (dragDomain.current) return;
    const next = splitGroups(brands);
    setGroups(next);
    groupsRef.current = next;
  }, [brands]);

  function updateGroups(next: Groups) {
    groupsRef.current = next;
    setGroups(next);
  }

  function locateDrop(
    clientX: number,
    clientY: number,
  ): { placement: BrandPlacement; index: number } | null {
    const node = document.elementFromPoint(clientX, clientY);
    if (!(node instanceof Element)) return null;
    const row = node.closest<HTMLElement>("[data-brand-domain]");
    const groupNode = node.closest<HTMLElement>("[data-brand-group]");
    if (!groupNode) return null;
    const placement = groupNode.dataset.brandGroup;
    if (placement !== "top" && placement !== "more") return null;

    const list = groupsRef.current[placement].filter(
      (brand) => brand.domain !== dragDomain.current,
    );
    if (row?.dataset.brandDomain === dragDomain.current) return null;
    if (!row) {
      return { placement, index: list.length };
    }
    const overDomain = row.dataset.brandDomain || "";
    const overIndex = list.findIndex((brand) => brand.domain === overDomain);
    if (overIndex < 0) return { placement, index: list.length };
    const rect = row.getBoundingClientRect();
    const before = clientY < rect.top + rect.height / 2;
    return { placement, index: before ? overIndex : overIndex + 1 };
  }

  async function save(next: Groups) {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/brands/layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          top: next.top.map((brand) => brand.domain),
          more: next.more.map((brand) => brand.domain),
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        setError(body?.error || "The layout could not be saved.");
        updateGroups(splitGroups(brands));
        return;
      }
      router.refresh();
    } catch {
      setError("The layout could not be saved.");
      updateGroups(splitGroups(brands));
    } finally {
      setSaving(false);
    }
  }

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (saving) return;
    const row = (event.target as Element).closest<HTMLElement>("[data-brand-domain]");
    if (!row?.dataset.brandDomain) return;
    event.preventDefault();
    panelRef.current?.setPointerCapture(event.pointerId);
    dragDomain.current = row.dataset.brandDomain;
    startGroups.current = groupsRef.current;
    setDragging(row.dataset.brandDomain);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const domain = dragDomain.current;
    if (!domain) return;
    const edge = 56;
    if (event.clientY < edge) window.scrollBy(0, -18);
    else if (event.clientY > window.innerHeight - edge) window.scrollBy(0, 18);
    const drop = locateDrop(event.clientX, event.clientY);
    if (!drop) return;
    const next = moveBrand(groupsRef.current, domain, drop.placement, drop.index);
    if (!sameOrder(next, groupsRef.current)) updateGroups(next);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragDomain.current) return;
    if (panelRef.current?.hasPointerCapture(event.pointerId)) {
      panelRef.current.releasePointerCapture(event.pointerId);
    }
    dragDomain.current = null;
    setDragging(null);
    if (!sameOrder(groupsRef.current, startGroups.current)) {
      void save(groupsRef.current);
    }
  }

  function renderGroup(placement: BrandPlacement, label: string) {
    return (
      <section data-brand-group={placement} className="min-w-0">
        <h4 className="text-[10px] uppercase tracking-[0.14em] text-brand-500 mb-2">
          {label}
        </h4>
        <ul className="border border-brand-800 divide-y divide-brand-800 min-h-12">
          {groups[placement].map((brand) => (
            <li
              key={brand.domain}
              data-brand-domain={brand.domain}
              className={`flex items-center gap-2 px-2 py-2 min-w-0 touch-none select-none cursor-grab active:cursor-grabbing ${
                dragging === brand.domain ? "bg-gold/10" : "bg-brand-950"
              }`}
            >
              <GripVertical
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-brand-500"
              />
              <span className="min-w-0 flex-1 truncate text-sm text-brand-200">
                {brand.name}
              </span>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <div
      ref={panelRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="max-w-xl mx-auto mt-6 border border-gold/40 bg-brand-950 px-3 py-4 sm:px-4"
    >
      <h3 className="font-heading text-sm font-bold tracking-wide uppercase text-gold mb-1 text-center">
        Arrange brands
      </h3>
      <p className="text-[11px] text-brand-500 text-center mb-4">
        Drag a brand to reorder it or move it between groups.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {renderGroup("top", "Top")}
        {renderGroup("more", "See more brands")}
      </div>
      {saving ? (
        <p className="mt-3 text-sm text-brand-400" role="status">
          Saving…
        </p>
      ) : null}
      {error ? (
        <p className="mt-3 text-sm text-red-300" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

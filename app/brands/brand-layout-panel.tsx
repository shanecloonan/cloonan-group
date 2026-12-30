"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GripVertical } from "lucide-react";
import type { BrandPlacementChoice } from "@/lib/brand-listings";

function sameOrder(a: BrandPlacementChoice[], b: BrandPlacementChoice[]) {
  return a.map((brand) => brand.domain).join() === b.map((brand) => brand.domain).join();
}

function moveBrand(
  brands: BrandPlacementChoice[],
  domain: string,
  targetIndex: number,
): BrandPlacementChoice[] {
  const moving = brands.find((brand) => brand.domain === domain);
  if (!moving) return brands;
  const next = brands.filter((brand) => brand.domain !== domain);
  const insertAt = Math.max(0, Math.min(targetIndex, next.length));
  return [...next.slice(0, insertAt), moving, ...next.slice(insertAt)];
}

export default function BrandLayoutPanel({
  brands,
}: {
  brands: BrandPlacementChoice[];
}) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const [order, setOrder] = useState<BrandPlacementChoice[]>(brands);
  const [dragging, setDragging] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const orderRef = useRef(order);
  const dragDomain = useRef<string | null>(null);
  const startOrder = useRef(order);

  useEffect(() => {
    if (dragDomain.current) return;
    setOrder(brands);
    orderRef.current = brands;
  }, [brands]);

  function updateOrder(next: BrandPlacementChoice[]) {
    orderRef.current = next;
    setOrder(next);
  }

  function locateDrop(clientX: number, clientY: number): number | null {
    const node = document.elementFromPoint(clientX, clientY);
    if (!(node instanceof Element)) return null;
    const row = node.closest<HTMLElement>("[data-brand-domain]");
    const groupNode = node.closest<HTMLElement>("[data-brand-group]");
    if (!groupNode) return null;

    const list = orderRef.current.filter(
      (brand) => brand.domain !== dragDomain.current,
    );
    if (row?.dataset.brandDomain === dragDomain.current) return null;
    if (!row) return list.length;
    const overDomain = row.dataset.brandDomain || "";
    const overIndex = list.findIndex((brand) => brand.domain === overDomain);
    if (overIndex < 0) return list.length;
    const rect = row.getBoundingClientRect();
    const before = clientY < rect.top + rect.height / 2;
    return before ? overIndex : overIndex + 1;
  }

  async function save(next: BrandPlacementChoice[]) {
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/brands/layout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          top: next.map((brand) => brand.domain),
          more: [],
        }),
      });
      const body = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      if (!response.ok) {
        setError(body?.error || "The layout could not be saved.");
        updateOrder(brands);
        return;
      }
      router.refresh();
    } catch {
      setError("The layout could not be saved.");
      updateOrder(brands);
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
    startOrder.current = orderRef.current;
    setDragging(row.dataset.brandDomain);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const domain = dragDomain.current;
    if (!domain) return;
    const edge = 56;
    if (event.clientY < edge) window.scrollBy(0, -18);
    else if (event.clientY > window.innerHeight - edge) window.scrollBy(0, 18);
    const drop = locateDrop(event.clientX, event.clientY);
    if (drop == null) return;
    const next = moveBrand(orderRef.current, domain, drop);
    if (!sameOrder(next, orderRef.current)) updateOrder(next);
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragDomain.current) return;
    if (panelRef.current?.hasPointerCapture(event.pointerId)) {
      panelRef.current.releasePointerCapture(event.pointerId);
    }
    dragDomain.current = null;
    setDragging(null);
    if (!sameOrder(orderRef.current, startOrder.current)) {
      void save(orderRef.current);
    }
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
        Drag a brand to reorder it.
      </p>
      <section data-brand-group="top" className="min-w-0">
        <ul className="border border-brand-800 divide-y divide-brand-800 min-h-12">
          {order.map((brand) => (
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

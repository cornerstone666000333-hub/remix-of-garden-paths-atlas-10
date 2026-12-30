import { bookshopHead } from '@/lib/bookshop/seo';
import type { CSSProperties } from "react";
import { useState } from "react";
import { useEffect } from "react";
import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import capturedCSS from "../styles/bookshop/pages/index.css?raw";
import flightCSS from "../styles/bookshop/imported-flight.css?raw";
import { readerCovers } from "../lib/bookshop/reader-covers";
import { sellers } from "../lib/bookshop/sellers";
import { canRunBookFlight } from "../lib/bookshop/book-flight";
import catalogueManifest from "../../public/bookshop/catalogue-data/manifest.json";

const atlas = { url: "https://compass-and-collection.lovable.app/__l5e/assets-v1/64b9eff7-b094-45ef-a0ea-1c2a16e2ac80/readers-cover-atlas.webp" };

export const Route = createFileRoute("/bookshop/")({
  head: () => bookshopHead({ path: "/bookshop", title: "Fresh Teacher’s Bookshop, Kampala | School books, novels and stationery online" }),
  staticData: { sitemap: true, importedDocument: { html: { "lang": "en" }, body: {  } } },
  component: Index,
});

function Index() {

  const coversRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const band = coversRef.current;
    const topRow = band?.querySelector<HTMLElement>("#d0");
    const bottomRow = band?.querySelector<HTMLElement>("#d1");
    if (!band || !topRow || !bottomRow) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (reducedMotion.matches) {
        topRow.style.transform = "none";
        bottomRow.style.transform = "none";
        return;
      }
      const rect = band.getBoundingClientRect();
      const distance = window.innerHeight - rect.top;
      // Original site's opposing, scroll-linked cover movement.
      if (distance > -200 && rect.bottom > -200) {
        topRow.style.transform = `translateX(${-distance * 0.55}px)`;
        bottomRow.style.transform = `translateX(${distance * 0.55}px)`;
      }
    };
    const onScroll = () => {
      if (!reducedMotion.matches && !frame) frame = window.requestAnimationFrame(update);
    };
    // Transformed rows can keep native lazy loading from seeing incoming covers.
    // Load both rows as the band approaches, not on the initial page view.
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      band.querySelectorAll<HTMLImageElement>("img").forEach(image => { image.loading = "eager"; });
      observer.disconnect();
    }, { rootMargin: "600px" });
    observer.observe(band);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    reducedMotion.addEventListener("change", update);
    update();
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);
  return (
    <>
      <style>{capturedCSS}</style>
    <style>{"@layer imported-inline{@media(max-width:767px){[data-import-mobile-style=\"0\"]{transform:none!important;}}}"}</style>
      <main id="main">
        <ImportedSectionWINNERSstartHere />
        <ImportedSectionWhichClassAreYou />
        <ImportedSectionWalkTheShelves />
        <div ref={coversRef} data-testid="book-cover-band" className="dr bg-(--r) gap-[18px] overflow-clip py-[34px]" aria-hidden="true">
          <div className="gap-[18px] w-max will-change-transform" id="d0">
            {readerCovers.map(book => <img key={book.slug} src={book.url} alt="" loading="lazy" width="160" height="220" style={{ objectFit: "contain" }} />)}
          </div>
          <div className="gap-[18px] ml-[-1000px] w-max will-change-transform" id="d1">
            {[...readerCovers].reverse().map(book => <img key={book.slug} src={book.url} alt="" loading="lazy" width="160" height="220" style={{ objectFit: "contain" }} />)}
          </div>
        </div>
        <ImportedSectionFromNewTaxiPark />
        <section className="sec in mx-auto max-w-[1320px]">
          <div className="hd2 items-end flex-wrap gap-y-[10px] gap-x-[24px] justify-between">
            <h2>Before you ask</h2>
            <a className="font-semibold min-h-[44px]" href="/bookshop/help">All help</a>
          </div>
          <details>
            <summary className="cursor-pointer font-semibold gap-[16px] justify-between list-none py-[18px] px-0">Do you deliver?</summary>
            <p className="mt-0 mr-0 mb-[20px] ml-0 max-w-[68ch]">Each bookshop arranges its own delivery. Ask the seller about the cost and time before you pay.</p>
          </details>
          <details>
            <summary className="cursor-pointer font-semibold gap-[16px] justify-between list-none py-[18px] px-0">What if I cannot find an item?</summary>
            <p className="mt-0 mr-0 mb-[20px] ml-0 max-w-[68ch]">Send us the name on WhatsApp 0750 687 790 and we will help you find a seller who has it.</p>
          </details>
          <details>
            <summary className="cursor-pointer font-semibold gap-[16px] justify-between list-none py-[18px] px-0">Do you have revision guides and past papers?</summary>
            <p className="mt-0 mr-0 mb-[20px] ml-0 max-w-[68ch]">Yes, several sellers list them for PLE, UCE and UACE. Search by level and subject.</p>
          </details>
          <details>
            <summary className="cursor-pointer font-semibold gap-[16px] justify-between list-none py-[18px] px-0">Do you sell novels and African literature?</summary>
            <p className="mt-0 mr-0 mb-[20px] ml-0 max-w-[68ch]">Yes, by African and international authors, along with readers in many Ugandan languages.</p>
          </details>
          <details>
            <summary className="cursor-pointer font-semibold gap-[16px] justify-between list-none py-[18px] px-0">Can I collect from the seller?</summary>
            <p className="mt-0 mr-0 mb-[20px] ml-0 max-w-[68ch]">Often, yes. The seller’s address is on each item. Call first to confirm the book is there.</p>
          </details>
        </section>
      </main>
      <div className="sr overflow-hidden w-px [clip-path:inset(50%)]" id="say" role="status" aria-live="polite" />
    </>
  );
}

function ImportedHeroHeading({ flying }: { flying: boolean }) {
  return <>
        <h1 className="text-[clamp(34px,5.4vw,60px)]" aria-label="Fresh Teacher’s Bookshop">
          <span className="wn items-end gap-[clamp(3px,0.5vw,8px)] h-[clamp(118px,min(19vw,22vh),250px)] justify-center max-w-full px-[clamp(4px,1.4vw,22px)] w-max" aria-hidden="true">
            <i className="[box-shadow:rgba(255,255,255,0.467)_8px_0px_10px_-8px_inset,rgba(0,0,0,0.467)_-10px_0px_12px_-9px_inset] not-italic place-items-center" style={{ "--i": "0", "--h": "100%", "--c": "var(--v)", "--t": "#fff" } as CSSProperties}>
              <b className="text-[clamp(38px,min(9.2vw,11vh),124px)] font-black tracking-[-0.03em] leading-none">F</b>
            </i>
            <i className="[box-shadow:rgba(255,255,255,0.467)_8px_0px_10px_-8px_inset,rgba(0,0,0,0.467)_-10px_0px_12px_-9px_inset] not-italic place-items-center" style={{ "--i": "1", "--h": "86%", "--c": "var(--r)", "--t": "#fff" } as CSSProperties}>
              <b className="text-[clamp(38px,min(9.2vw,11vh),124px)] font-black tracking-[-0.03em] leading-none">R</b>
            </i>
            <i className="[box-shadow:rgba(255,255,255,0.467)_8px_0px_10px_-8px_inset,rgba(0,0,0,0.467)_-10px_0px_12px_-9px_inset] not-italic place-items-center" style={{ "--i": "2", "--h": "95%", "--c": "var(--n)", "--t": "#fff" } as CSSProperties}>
              <b className="text-[clamp(38px,min(9.2vw,11vh),124px)] font-black tracking-[-0.03em] leading-none">E</b>
            </i>
            <i className="[box-shadow:rgba(255,255,255,0.467)_8px_0px_10px_-8px_inset,rgba(0,0,0,0.467)_-10px_0px_12px_-9px_inset] not-italic place-items-center" style={{ "--i": "3", "--h": "82%", "--c": "var(--p)", "--t": "var(--n)" } as CSSProperties}>
              <b className="text-[clamp(38px,min(9.2vw,11vh),124px)] font-black tracking-[-0.03em] leading-none">S</b>
            </i>
            <i className="[box-shadow:rgba(255,255,255,0.467)_8px_0px_10px_-8px_inset,rgba(0,0,0,0.467)_-10px_0px_12px_-9px_inset] not-italic place-items-center" style={{ "--i": "4", "--h": "98%", "--c": "#087A5B", "--t": "#fff" } as CSSProperties}>
              <b className="text-[clamp(38px,min(9.2vw,11vh),124px)] font-black tracking-[-0.03em] leading-none">H</b>
            </i>
          </span>
          <span className="sh text-[clamp(38px,min(7vw,7.6vh),88px)] tracking-[-0.04em] leading-none mt-[clamp(8px,1.4vh,16px)]" aria-hidden="true">Teacher’s Bookshop</span>
        </h1>
        <p className="text-[clamp(16px,1.5vw,19px)] mt-[14px] mr-auto mb-0 ml-auto max-w-[72ch] text-balance">{catalogueManifest.total.toLocaleString("en-UG")} books and supplies from {sellers.length} bookshops. Compare, then buy directly from the seller.</p>
        <div className="go gap-[12px] justify-center mt-[22px]">
          <a className="btn [@media(max-width:680px)]:flex-auto [@media(max-width:680px)]:whitespace-nowrap" href="#class">Pick your class</a>
        </div>
        <div className="tip mt-[14px] mr-0 mb-[-22px] ml-0 relative z-3">
          <span className="bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--r) text-[18px] font-semibold py-[9px] px-[20px]">{flying ? "Scroll, and watch it open" : "Tap a book to see its price"}</span>
        </div>

  </>;
}

function ImportedSectionWINNERSstartHere() {
  const [openBook, setOpenBook] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const flightRef = useRef<HTMLElement | null>(null);
  const controller = useRef<{ start(): void; setPaused(value: boolean): void; dispose(): void } | null>(null);
  useEffect(() => {
    const hero = heroRef.current;
    const section = flightRef.current;
    if (!hero || !section) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
    const allowed = canRunBookFlight({ reducedMotion: motion.matches, saveData: device.connection?.saveData ?? false, effectiveType: device.connection?.effectiveType ?? "", deviceMemory: device.deviceMemory ?? null });
    if (!allowed) return;
    let cancelled = false;
    let removeScroll = () => {};
    const entrances = [...hero.querySelectorAll<HTMLElement>(".bk")].filter(book => book.offsetWidth > 0).map((book, index) => {
      const tilt = (index % 2 ? 1 : -1) * (9 + index % 3 * 5);
      const turn = "rotateY(24deg)";
      return book.animate([
        { transform: `translateY(-120vh) rotate(${tilt * 2}deg) ${turn}`, easing: "cubic-bezier(.5,0,.9,.6)" },
        { transform: `translateY(0) rotate(${tilt * .35}deg) ${turn}`, offset: .5, easing: "ease-out" },
        { transform: `translateY(-52px) rotate(${-tilt * .3}deg) ${turn}`, offset: .68, easing: "ease-in" },
        { transform: `translateY(0) rotate(${tilt * .12}deg) ${turn}`, offset: .84, easing: "ease-out" },
        { transform: `translateY(-9px) ${turn}`, offset: .92, easing: "ease-in" }, { transform: turn },
      ], { duration: 1250, delay: 120 + index * 130, fill: "backwards" });
    });
    const move = (event: PointerEvent) => hero.querySelector<HTMLElement>("#shelf")?.style.setProperty("--mx", (event.clientX / window.innerWidth * 2 - 1).toFixed(2));
    hero.addEventListener("pointermove", move);
    const disable = () => {
      cancelled = true;
      entrances.forEach(animation => animation.cancel());
      controller.current?.dispose(); controller.current = null;
      setActive(false);
    };
    motion.addEventListener("change", disable);
    const lost = () => { if (!cancelled) disable(); };
    section.querySelector("canvas")?.addEventListener("webglcontextlost", lost);
    void (async () => {
      try {
        const flightPath = "/bookshop/animations/winners-flight.js";
        const wallPath = "/bookshop/animations/winners-wall.js";
        const [renderer, wall] = await Promise.all([import(/* @vite-ignore */ flightPath), import(/* @vite-ignore */ wallPath)]);
        if (cancelled) return;
        const scene = await renderer.flight(section, readerCovers.length ? Array.from({ length: 40 }, (_, i) => { const book = readerCovers[i % readerCovers.length]!; return [book.slug, book.title]; }) : wall.default, atlas.url);
        if (cancelled) { scene.dispose(); return; }
        controller.current = scene;
        // Do not jump back to the top if someone starts browsing before loading finishes.
        if (window.scrollY < 40) setActive(true);
        else {
          const backToTop = () => { if (!cancelled && window.scrollY < 40) { setActive(true); window.removeEventListener("scroll", backToTop); } };
          window.addEventListener("scroll", backToTop, { passive: true });
          removeScroll = () => window.removeEventListener("scroll", backToTop);
        }
      } catch { /* Texture or WebGL unavailable: keep the working shelf. */ }
    })();
    return () => {
      cancelled = true; removeScroll();
      entrances.forEach(animation => animation.cancel());
      hero.removeEventListener("pointermove", move);
      motion.removeEventListener("change", disable);
      section.querySelector("canvas")?.removeEventListener("webglcontextlost", lost);
      controller.current?.dispose(); controller.current = null;
    };
  }, []);
  useEffect(() => { if (active) controller.current?.start(); }, [active]);
  return (
    <>
    <style>{flightCSS}</style>
    <section ref={heroRef} data-flight-active={active} className="hero bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--y) overflow-clip relative">
      <div className="in mx-auto max-w-[1320px] text-center">
        <ImportedHeroHeading flying={false} />
        <div className="items-end gap-[clamp(12px,1.9vw,26px)] justify-center [perspective:1500px]" id="shelf">
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'MK Junior Literacy Pupil’s Book 1 by Kakembo Lucy, UGX 18,500. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'MK Junior Literacy Pupil’s Book 1 by Kakembo Lucy, UGX 18,500. Open'} onClick={() => setOpenBook(open => open === 'MK Junior Literacy Pupil’s Book 1 by Kakembo Lucy, UGX 18,500. Open' ? null : 'MK Junior Literacy Pupil’s Book 1 by Kakembo Lucy, UGX 18,500. Open')} aria-label="MK Junior Literacy Pupil’s Book 1 by Kakembo Lucy, UGX 18,500. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">MK Junior Literacy Pupil’s Book 1<b className="text-[15px] mt-auto">UGX 18,500</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/d246214720b11914.avif" alt="" width="160" height="220" fetchPriority={"high"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'MK Primary English Pupil’s Book 5, UGX 24,500. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'MK Primary English Pupil’s Book 5, UGX 24,500. Open'} onClick={() => setOpenBook(open => open === 'MK Primary English Pupil’s Book 5, UGX 24,500. Open' ? null : 'MK Primary English Pupil’s Book 5, UGX 24,500. Open')} aria-label="MK Primary English Pupil’s Book 5, UGX 24,500. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">MK Primary English Pupil’s Book 5<b className="text-[15px] mt-auto">UGX 24,500</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/a02068bb7d7bb7d9.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'Cambridge Advanced Learner’s Dictionary, UGX 65,000. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'Cambridge Advanced Learner’s Dictionary, UGX 65,000. Open'} onClick={() => setOpenBook(open => open === 'Cambridge Advanced Learner’s Dictionary, UGX 65,000. Open' ? null : 'Cambridge Advanced Learner’s Dictionary, UGX 65,000. Open')} aria-label="Cambridge Advanced Learner’s Dictionary, UGX 65,000. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">Cambridge Advanced Learner’s Dictionary<b className="text-[15px] mt-auto">UGX 65,000</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/80aafe8009c9f83f.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'Kobta junior workbook english - P2, UGX 16,000. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'Kobta junior workbook english - P2, UGX 16,000. Open'} onClick={() => setOpenBook(open => open === 'Kobta junior workbook english - P2, UGX 16,000. Open' ? null : 'Kobta junior workbook english - P2, UGX 16,000. Open')} aria-label="Kobta junior workbook english - P2, UGX 16,000. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">Kobta junior workbook english - P2<b className="text-[15px] mt-auto">UGX 16,000</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/abb9fa0ff082d47c.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'Longman Active Study Dictionary, UGX 55,000. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'Longman Active Study Dictionary, UGX 55,000. Open'} onClick={() => setOpenBook(open => open === 'Longman Active Study Dictionary, UGX 55,000. Open' ? null : 'Longman Active Study Dictionary, UGX 55,000. Open')} aria-label="Longman Active Study Dictionary, UGX 55,000. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">Longman Active Study Dictionary<b className="text-[15px] mt-auto">UGX 55,000</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/0d9b0dbc6c7b0f4d.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'MK Integrated Primary Science Pupil’s Book 4 by MK Primary Science Panel, UGX 27,000. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'MK Integrated Primary Science Pupil’s Book 4 by MK Primary Science Panel, UGX 27,000. Open'} onClick={() => setOpenBook(open => open === 'MK Integrated Primary Science Pupil’s Book 4 by MK Primary Science Panel, UGX 27,000. Open' ? null : 'MK Integrated Primary Science Pupil’s Book 4 by MK Primary Science Panel, UGX 27,000. Open')} aria-label="MK Integrated Primary Science Pupil’s Book 4 by MK Primary Science Panel, UGX 27,000. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">MK Integrated Primary Science Pupil’s Book 4<b className="text-[15px] mt-auto">UGX 27,000</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/f54a2006990c868c.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'Longhorn Integrated Science Pupil’s Book 6, UGX 25,000. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'Longhorn Integrated Science Pupil’s Book 6, UGX 25,000. Open'} onClick={() => setOpenBook(open => open === 'Longhorn Integrated Science Pupil’s Book 6, UGX 25,000. Open' ? null : 'Longhorn Integrated Science Pupil’s Book 6, UGX 25,000. Open')} aria-label="Longhorn Integrated Science Pupil’s Book 6, UGX 25,000. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">Longhorn Integrated Science Pupil’s Book 6<b className="text-[15px] mt-auto">UGX 25,000</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/93648d45a78c21fa.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
          <button className={"bk aspect-[0.74/1] flex-none relative" + (openBook === 'MK Primary Mathematics Pupil’s Book 6 (Competence Based), UGX 27,000. Open' ? " open" : "")} type="button" aria-expanded={openBook === 'MK Primary Mathematics Pupil’s Book 6 (Competence Based), UGX 27,000. Open'} onClick={() => setOpenBook(open => open === 'MK Primary Mathematics Pupil’s Book 6 (Competence Based), UGX 27,000. Open' ? null : 'MK Primary Mathematics Pupil’s Book 6 (Competence Based), UGX 27,000. Open')} aria-label="MK Primary Mathematics Pupil’s Book 6 (Competence Based), UGX 27,000. Open">
            <span className="pg bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-white [box-shadow:rgba(0,0,0,0.333)_9px_0px_10px_-8px_inset] flex-col text-[13px] leading-tight pt-[12px] pr-[8px] pb-[10px] pl-[16px] text-left">MK Primary Mathematics Pupil’s Book 6 (Competence Based)<b className="text-[15px] mt-auto">UGX 27,000</b><i className="not-italic font-semibold py-[8px] px-0 text-center">Contact seller</i></span>
            <span className="sp bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) w-[26px] [filter:brightness(0.8)]" />
            <span className="cvr [box-shadow:rgba(0,0,0,0.4)_5px_0px_6px_-4px_inset]"><img src="/bookshop/site-assets/9560e6cdddff8e02.avif" alt="" width="160" height="220" fetchPriority={"auto"} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
          </button>
        </div>
      </div>
      <div className="bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--v) [box-shadow:rgb(122,114,240)_0px_-6px_inset] h-[26px] relative z-1" />
    </section>
    <section ref={flightRef} id="fl3" className={active ? "fl3 go3" : "fl3"} aria-label="The shop in one book">
      <div className="fp">
        <div className="fc fc1" id="fc1"><div className="in mx-auto max-w-[1320px] text-center"><ImportedHeroHeading flying /></div></div>
        <canvas aria-hidden="true" />
        <div className="fc fc2"><h2>and the whole shop flies out</h2></div>
        <div className="fc fc3" aria-hidden="true" />
        <span className="ft" hidden />
      </div>
    </section>
    </>
  );
}

function ImportedSectionWhichClassAreYou() {
  return (
    <section className="sec in mx-auto max-w-[1320px]" id="class">
      <div className="hd2 items-end flex-wrap gap-y-[10px] gap-x-[24px] justify-between">
        <h2>Which class are you buying for?</h2>
        <Link className="font-semibold min-h-[44px]" to="/bookshop/shop" search={{ page: 1 }}>Browse everything</Link>
      </div>
      <div className="lad items-end [@media(max-width:760px)]:grid-cols-[repeat(5,1fr)]">
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "0", "--c": "#FFC629", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/nursery" search={{ class: "Baby", page: 1 }}>Baby</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "1", "--c": "#FFC629", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/nursery" search={{ class: "Middle", page: 1 }}>Middle</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "2", "--c": "#FFC629", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/nursery" search={{ class: "Top", page: 1 }}>Top</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "3", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P1", page: 1 }}>P1</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "4", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P2", page: 1 }}>P2</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "5", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P3", page: 1 }}>P3</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "6", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P4", page: 1 }}>P4</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "7", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P5", page: 1 }}>P5</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "8", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P6", page: 1 }}>P6</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "9", "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ class: "P7", page: 1 }}>P7</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "10", "--c": "#E3173E", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/secondary" search={{ class: "S1", page: 1 }}>S1</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "11", "--c": "#E3173E", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/secondary" search={{ class: "S2", page: 1 }}>S2</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "12", "--c": "#E3173E", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/secondary" search={{ class: "S3", page: 1 }}>S3</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "13", "--c": "#E3173E", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/secondary" search={{ class: "S4", page: 1 }}>S4</Link>
        <Link className="flex-1 flex-col font-extrabold tracking-[-0.03em]" style={{ "--k": "14", "--c": "#0B1F4B", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/alevel" search={{ page: 1 }}>S5–6</Link>
      </div>
      <div className="lk flex-wrap font-medium gap-y-[8px] gap-x-[24px] mt-[18px]">
        <Link to="/bookshop/shop/nursery" search={{ page: 1 }}><i className="mr-[8px] [vertical-align:-1px]" style={{ "--c": "#FFC629" } as CSSProperties} />Nursery</Link>
        <Link to="/bookshop/shop/primary" search={{ page: 1 }}><i className="mr-[8px] [vertical-align:-1px]" style={{ "--c": "#5148E0" } as CSSProperties} />Primary</Link>
        <Link to="/bookshop/shop/secondary" search={{ page: 1 }}><i className="mr-[8px] [vertical-align:-1px]" style={{ "--c": "#E3173E" } as CSSProperties} />O' Level</Link>
        <Link to="/bookshop/shop/alevel" search={{ page: 1 }}><i className="mr-[8px] [vertical-align:-1px]" style={{ "--c": "#0B1F4B" } as CSSProperties} />A' Level</Link>
      </div>
    </section>
  );
}

function ImportedSectionWalkTheShelves() {
  return (
    <section className="sec in mx-auto max-w-[1320px]">
      <div className="hd2 items-end flex-wrap gap-y-[10px] gap-x-[24px] justify-between">
        <h2>Walk the shelves</h2>
      </div>
      <div className="dg gap-[clamp(10px,1.3vw,18px)] grid-cols-12">
        <Link className="flex-col overflow-hidden" style={{ "--c": "#FFC629", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/nursery" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">Nursery</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Baby, Middle and Top Class. {catalogueManifest.collections["department/nursery"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#5148E0", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/primary" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">Primary</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">P1 to P7 and PLE revision. {catalogueManifest.collections["department/primary"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#E3173E", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/secondary" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">O' Level</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">S1 to S4 and UCE. {catalogueManifest.collections["department/secondary"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#0B1F4B", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/alevel" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">A' Level</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">S5, S6 and UACE. {catalogueManifest.collections["department/alevel"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#087A5B", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/university" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">University and law</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Medicine, nursing, law and more. {catalogueManifest.collections["department/university"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#FFB8D2", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/stories" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">Stories and novels</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Readers, novels and plays in many languages. {catalogueManifest.collections["department/stories"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#0E7FA8", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/reference" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">Dictionaries and atlases</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Dictionaries, atlases, maps and globes. {catalogueManifest.collections["department/reference"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#FF7A3D", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/stationery" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">Stationery and more</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Pens, paper, art, games and office supplies. {catalogueManifest.collections["department/stationery"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#7A2E8E", "--t": "#fff" } as CSSProperties} to="/bookshop/shop/faith" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">Bibles and faith</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Bibles, Quran and hymn books. {catalogueManifest.collections["department/faith"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
        <Link className="flex-col overflow-hidden" style={{ "--c": "#DCD8FF", "--t": "#0B1F4B" } as CSSProperties} to="/bookshop/shop/more" search={{ page: 1 }}>
          <b className="font-extrabold tracking-[-0.02em] leading-[1.1] max-w-[12ch] relative z-1">More finds</b>
          <span className="mt-auto z-1 [@media(max-width:760px)]:pr-[20px]">Everything else on the shelves. {catalogueManifest.collections["department/more"].toLocaleString("en-UG")} items</span>
          <i className="items-end gap-[5px]" aria-hidden="true">
            <u />
          </i>
        </Link>
      </div>
    </section>
  );
}

function ImportedSectionFromNewTaxiPark() {
  return (
    <section className="mp sec bg-none [background-position:0%_0%] [background-size:auto_auto] [background-repeat:repeat] [background-origin:padding-box] [background-clip:border-box] [background-attachment:scroll] bg-(--n)">
      <div className="in items-center gap-[clamp(20px,5vw,70px)] mx-auto max-w-[1320px]">
        <div>
          <h2>From the seller to your doorstep.</h2>
          <p style={{ maxWidth: "42ch" }}>Further away? Ask the seller for a delivery quote before you pay.</p>
          <a className="btn w" href="/bookshop/sellers">Find a seller</a>
        </div>
        <svg className="h-auto overflow-visible w-full" viewBox="0 0 660 480" role="img" aria-label="Routes from Kampala to Mbale, Gulu, Masaka and Fortportal">
          <g>
            <path className="rt fill-none" d="M253.30370370370363,97.52380952380953 Q367.847619047619 43.7316402116402 448.02962962962965,166.24761904761905" />
            <circle r="8" fill="#FFB8D2">
              <animateMotion {...({ dur: "3.4s", repeatCount: "indefinite", path: "M253.30370370370363,97.52380952380953 Q367.847619047619 43.7316402116402 448.02962962962965,166.24761904761905" } as any)} />
            </circle>
            <circle cx="448.02962962962965" cy="166.24761904761905" r="9" fill="#fff" />
            <text className="fill-white" x="462.02962962962965" y="172.24761904761905">Mbale</text>
          </g>
          <g>
            <path className="rt fill-none" d="M253.30370370370363,97.52380952380953 Q482.0603174603175 119.63703703703695 561.0074074074075,397.1428571428571" />
            <circle r="8" fill="#FFB8D2">
              <animateMotion {...({ dur: "4s", repeatCount: "indefinite", path: "M253.30370370370363,97.52380952380953 Q482.0603174603175 119.63703703703695 561.0074074074075,397.1428571428571" } as any)} />
            </circle>
            <circle cx="561.0074074074075" cy="397.1428571428571" r="9" fill="#fff" />
            <text className="fill-white" x="451.0074074074075" y="433.1428571428571">Gulu</text>
          </g>
          <g>
            <path className="rt fill-none" d="M253.30370370370363,97.52380952380953 Q219.5322751322751 85.20761904761906 137.5703703703703,193.90476190476193" />
            <circle r="8" fill="#FFB8D2">
              <animateMotion {...({ dur: "4.6s", repeatCount: "indefinite", path: "M253.30370370370363,97.52380952380953 Q219.5322751322751 85.20761904761906 137.5703703703703,193.90476190476193" } as any)} />
            </circle>
            <circle cx="137.5703703703703" cy="193.90476190476193" r="9" fill="#fff" />
            <text className="fill-white" x="61.57037037037031" y="199.90476190476193">Masaka</text>
          </g>
          <g>
            <path className="rt fill-none" d="M253.30370370370363,97.52380952380953 Q218.4391534391534 103.917671957672 105.4222222222222,253.82857142857145" />
            <circle r="8" fill="#FFB8D2">
              <animateMotion {...({ dur: "5.199999999999999s", repeatCount: "indefinite", path: "M253.30370370370363,97.52380952380953 Q218.4391534391534 103.917671957672 105.4222222222222,253.82857142857145" } as any)} />
            </circle>
            <circle cx="105.4222222222222" cy="253.82857142857145" r="9" fill="#fff" />
            <text className="fill-white" x="57.4222222222222" y="287.8285714285714">Fortportal</text>
          </g>
          <circle cx="253.30370370370363" cy="97.52380952380953" r="17" fill="#E3173E" stroke="#fff" strokeWidth="5" />
          <text className="fill-white" style={{ fontSize: "28px" }} x="209.30370370370363" y="67.52380952380953">Kampala</text>
        </svg>
      </div>
    </section>
  );
}

import { Children, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "motion/react";

export default function Shelf({ children, label }) {
  const reduce = useReducedMotion();
  // open on the middle book, so there are books on both sides
  const [start] = useState(() => Math.floor((Children.count(children) - 1) / 2));
  const [viewport, embla] = useEmblaCarousel({ startIndex: start, align: "center", containScroll: false, slidesToScroll: 1, duration: 34 });
  const [arrows, setArrows] = useState([false, false]);
  useEffect(() => {
    if (!embla) return;
    const update = () => {
      setArrows([embla.canScrollPrev(), embla.canScrollNext()]);
      // the selected book is drawn big, the others small
      embla.slideNodes().forEach((node, i) => node.toggleAttribute("data-big", i === embla.selectedScrollSnap()));
    };
    update();
    embla.on("select", update).on("reInit", update);
    return () => {
      embla.off("select", update).off("reInit", update);
    };
  }, [embla]);
  const move = (forward) => (forward ? embla?.scrollNext(reduce) : embla?.scrollPrev(reduce));
  return (
    <div
      role="region"
      aria-label={label}
      aria-roledescription="carousel"
      className="book-row relative"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight");
        }
      }}
    >
      <div ref={viewport} tabIndex={0} className="overflow-hidden">
        <div className="shelf-track">{children}</div>
      </div>
      {arrows.some(Boolean) && (
        <div className="shelf-buttons">
          {[ChevronLeft, ChevronRight].map((Icon, index) => (
            <button
              type="button"
              key={index}
              aria-label={index ? "Next books" : "Previous books"}
              className="shelf-arrow"
              disabled={!arrows[index]}
              onClick={() => move(index === 1)}
            >
              <Icon size={21} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import React, { useLayoutEffect, useRef, useState } from 'react';

export default function GraphToolbarCounts({ summary, short, primary, children }) {
  const container = useRef(null);
  const full = useRef(null);
  const primaryText = useRef(null);
  const [display, setDisplay] = useState({ compact: false, clipped: false });

  useLayoutEffect(() => {
    const box = container.current;
    const text = full.current;
    const main = primaryText.current;
    const measure = () => {
      const width = box.clientWidth;
      const compact = Boolean(short) && main.offsetWidth > width;
      const clipped = text.getBoundingClientRect().width > width;
      setDisplay((current) => current.compact === compact && current.clipped === clipped ? current : { compact, clipped });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(text);
    observer.observe(main);
    return () => observer.disconnect();
  }, [short, summary]);

  return (
    <p ref={container} className={`graph_window_counts graph_toolbar_counts${display.compact ? ' is-compact' : ''}${display.clipped ? ' linkx_tooltip_anchor' : ''}`}
      aria-live="polite" tabIndex={display.clipped ? 0 : undefined}
      data-tooltip-placement="bottom" data-tooltip={display.clipped ? summary : undefined}>
      <span ref={full} className="graph_toolbar_counts_full">
        <span ref={primaryText} className="graph_toolbar_counts_primary">{primary}</span>{children}
      </span>
      {display.compact ? <span aria-hidden="true">{short}</span> : null}
    </p>
  );
}

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

function WindowIcon({ path }) {
  if (!path) return null;
  return (
    <svg className="presentation_picker_icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  );
}

// disabledHint: why the picker is greyed, said in its tooltip (2026-12-26).
export default function PresentationWindowPicker({ paneNumber, item, windows, iconPaths, onPick, missingTitle, disabled = false, disabledHint = '' }) {
  const [menu, setMenu] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  const title = item?.customTitle || item?.title || missingTitle || 'Choose a window';

  const closeMenu = () => {
    setMenu(null);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const openMenu = () => {
    const bounds = triggerRef.current.getBoundingClientRect();
    const above = bounds.top - 12;
    const below = document.documentElement.clientHeight - bounds.bottom - 12;
    const opensUp = below < 200 && above > below;
    setMenu({ opensUp, maxHeight: Math.max(0, opensUp ? above : below) });
  };

  useLayoutEffect(() => {
    if (!menu || disabled) return;
    const list = menuRef.current;
    list.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
  }, [menu, disabled]);

  useEffect(() => {
    if (!menu) return undefined;
    if (disabled) {
      setMenu(null);
      return undefined;
    }
    const onOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setMenu(null);
    };
    const onResize = () => setMenu(null);
    document.addEventListener('pointerdown', onOutside);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      window.removeEventListener('resize', onResize);
    };
  }, [menu, disabled]);

  const onMenuKey = (event) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const options = [...event.currentTarget.querySelectorAll('[role="menuitemradio"]')];
    const index = options.indexOf(document.activeElement);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : (index + step + options.length) % options.length;
    options[next]?.focus();
  };

  const choose = (id) => {
    onPick(id);
    closeMenu();
  };

  return (
    <>
      <div className="presentation_picker_current" title={title}>
        <WindowIcon path={iconPaths[item?.type]} />
        <span className="presentation_picker_title">{title}</span>
      </div>
      <div
        ref={rootRef}
        className="presentation_picker"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null);
        }}
        onKeyDown={(event) => {
          if (!menu || event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          closeMenu();
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          className={`graph_window_icon_button linkx_tooltip_anchor presentation_picker_trigger${menu ? ' is-active' : ''}`}
          aria-label={`Choose window for pane ${paneNumber}: ${title}`}
          aria-haspopup="menu"
          aria-expanded={Boolean(menu && !disabled)}
          aria-controls={menu && !disabled ? menuId : undefined}
          disabled={disabled}
          data-tooltip-placement="bottom"
          data-tooltip={disabled && disabledHint ? `Window: ${title} (${disabledHint})` : `Window: ${title}`}
          onClick={() => { if (menu) setMenu(null); else openMenu(); }}
          onKeyDown={(event) => {
            if (!menu && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
              event.preventDefault();
              openMenu();
            }
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {menu && !disabled ? (
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={`Windows for pane ${paneNumber}`}
            className={`graph_overlay_menu_list presentation_picker_menu${menu.opensUp ? ' is-above' : ''}`}
            style={{ maxHeight: menu.maxHeight }}
            onKeyDown={onMenuKey}
          >
            <button type="button" role="menuitemradio" tabIndex={-1} aria-checked={!item} className="graph_overlay_menu_item" onClick={() => choose('')}>
              <span className="graph_overlay_menu_check" aria-hidden="true">{item ? '' : '●'}</span>
              <span className="presentation_picker_title">Empty pane</span>
            </button>
            {windows.map((entry) => {
              const selected = entry.id === item?.id;
              return (
                <button key={entry.id} type="button" role="menuitemradio" tabIndex={-1} aria-checked={selected} className="graph_overlay_menu_item" onClick={() => choose(entry.id)}>
                  <span className="graph_overlay_menu_check" aria-hidden="true">{selected ? '●' : ''}</span>
                  <WindowIcon path={iconPaths[entry.type]} />
                  <span className="presentation_picker_title">{entry.customTitle || entry.title}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </>
  );
}

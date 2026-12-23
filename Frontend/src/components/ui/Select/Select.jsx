import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

import { FormField } from "@/components/ui/FormField";
import { fieldStyles } from "@/components/ui/Input/Input.styles";
import { cn } from "@/lib/cn";

const toOption = (o) => (typeof o === "string" ? { value: o, label: o } : o);
const MENU_GAP = 4;
const MENU_MAX_HEIGHT = 256;

// App-styled select with the native API: `options` ([{ value, label }] or strings), onChange gets { target: { value } }
export const Select = forwardRef(function Select(
  {
    label,
    error,
    helperText,
    required,
    size,
    id,
    name,
    options = [],
    placeholder,
    className,
    wrapperClassName,
    value,
    onChange,
    disabled,
    style,
    "aria-label": ariaLabel,
  },
  ref,
) {
  const autoId = useId();
  const selectId = id ?? autoId;
  const listId = `${selectId}-list`;
  const items = options.map(toOption);
  const selectedIndex = items.findIndex(
    (o) => String(o.value) === String(value ?? ""),
  );
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuPos, setMenuPos] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const setTriggerRef = (node) => {
    triggerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  const place = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const below = window.innerHeight - rect.bottom;
    const up = below < MENU_MAX_HEIGHT + MENU_GAP && rect.top > below;
    setMenuPos({
      left: rect.left,
      width: rect.width,
      top: up ? undefined : rect.bottom + MENU_GAP,
      bottom: up ? window.innerHeight - rect.top + MENU_GAP : undefined,
    });
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = (e) => {
      if (
        !triggerRef.current?.contains(e.target) &&
        !menuRef.current?.contains(e.target)
      )
        setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (open && activeIndex >= 0) {
      menuRef.current
        ?.querySelector(`[data-index="${activeIndex}"]`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [open, activeIndex]);

  const openMenu = () => {
    if (disabled) return;
    place();
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const choose = (option) => {
    setOpen(false);
    triggerRef.current?.focus();
    if (String(option.value) !== String(value ?? "")) {
      onChange?.({
        target: { value: String(option.value), name },
        currentTarget: { value: String(option.value), name },
      });
    }
  };

  const onKeyDown = (e) => {
    if (disabled) return;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActiveIndex(e.key === "Home" ? 0 : items.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (items[activeIndex]) choose(items[activeIndex]);
    } else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
    }
  };

  const menu =
    open && menuPos
      ? createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-labelledby={selectId}
            style={{
              position: "fixed",
              left: menuPos.left,
              top: menuPos.top,
              bottom: menuPos.bottom,
              minWidth: menuPos.width,
              maxHeight: MENU_MAX_HEIGHT,
            }}
            className="z-[1000] max-w-[min(24rem,calc(100vw-16px))] overflow-y-auto rounded-xl border border-line-card bg-surface-card p-1 shadow-lg"
          >
            {items.length === 0 && (
              <li className="px-3 py-2 text-[13px] text-ink-muted">
                No options
              </li>
            )}
            {items.map((o, i) => {
              const isSelected = i === selectedIndex;
              return (
                <li
                  key={`${o.value}-${i}`}
                  id={`${listId}-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(o)}
                  title={o.label}
                  className={cn(
                    "flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] text-ink-primary transition-colors",
                    i === activeIndex && "bg-action-primary-soft",
                    isSelected && "font-semibold text-action-primary",
                  )}
                >
                  <span className="truncate">{o.label}</span>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )
      : null;

  return (
    <FormField
      label={label}
      htmlFor={selectId}
      required={required}
      error={error}
      helperText={helperText}
      className={wrapperClassName}
    >
      <div className="relative">
        <button
          ref={setTriggerRef}
          id={selectId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={
            open && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined
          }
          aria-label={ariaLabel}
          aria-invalid={Boolean(error)}
          disabled={disabled}
          style={style}
          onClick={() => (open ? setOpen(false) : openMenu())}
          onKeyDown={onKeyDown}
          className={cn(
            fieldStyles({ size, invalid: Boolean(error) }),
            "flex items-center pr-9 text-left",
            // Buttons match :read-only, so undo the read-only grey from fieldStyles
            "read-only:bg-surface-card read-only:text-ink-primary read-only:focus:ring-2",
            !disabled &&
              "cursor-pointer read-only:cursor-pointer hover:border-action-primary",
            open && "border-action-primary ring-2 ring-action-primary-ring",
            className,
          )}
        >
          <span className={cn("block truncate", !selected && "text-ink-muted")}>
            {selected ? selected.label : (placeholder ?? "")}
          </span>
        </button>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted transition-transform duration-200",
            open && "rotate-180 text-action-primary",
          )}
        />
      </div>
      {menu}
    </FormField>
  );
});

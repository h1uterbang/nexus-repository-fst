'use client';

import React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import styles from './CustomSelect.module.css';

export interface CustomSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface CustomSelectProps {
  id?: string;
  label?: string;
  labelClassName?: string;
  value: string;
  options: CustomSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function CustomSelect({
  id,
  label,
  labelClassName,
  value,
  options,
  onChange,
  placeholder,
  error,
  disabled = false,
  required = false,
  className = '',
  ariaLabel,
}: CustomSelectProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const labelId = `${triggerId}-label`;
  const listboxId = `${triggerId}-listbox`;
  const errorId = error ? `${triggerId}-error` : undefined;

  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const optionRefs = React.useRef<Array<HTMLLIElement | null>>([]);

  const selectedIndex = React.useMemo(
    () => options.findIndex((opt) => opt.value === value),
    [options, value]
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;
  const isPlaceholder = !selectedOption || selectedOption.value === '';
  const displayLabel = selectedOption?.label ?? placeholder ?? '';

  const findNextEnabledIndex = React.useCallback(
    (startIndex: number, step: 1 | -1) => {
      if (options.length === 0) return -1;
      for (let offset = 0; offset < options.length; offset++) {
        const idx = (startIndex + offset * step + options.length) % options.length;
        if (!options[idx]?.disabled) return idx;
      }
      return -1;
    },
    [options]
  );

  const openListbox = React.useCallback(
    (initialIndex?: number) => {
      if (disabled) return;
      const fallback = selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex
        : findNextEnabledIndex(0, 1);
      setActiveIndex(initialIndex !== undefined ? initialIndex : fallback);
      setOpen(true);
    },
    [disabled, selectedIndex, options, findNextEnabledIndex]
  );

  const closeListbox = React.useCallback((returnFocus = false) => {
    setOpen(false);
    setActiveIndex(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const commitOption = React.useCallback(
    (opt: CustomSelectOption | undefined) => {
      if (!opt || opt.disabled) return;
      onChange(opt.value);
      closeListbox(true);
    },
    [onChange, closeListbox]
  );

  React.useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target && wrapperRef.current && !wrapperRef.current.contains(target)) {
        closeListbox(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open, closeListbox]);

  React.useEffect(() => {
    if (!open || activeIndex < 0) return;
    optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'ArrowDown': {
        e.preventDefault();
        if (!open) {
          const start = selectedIndex >= 0 ? selectedIndex : 0;
          openListbox(findNextEnabledIndex(start, 1));
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(prev + 1, 1));
        }
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        if (!open) {
          const start = selectedIndex >= 0 ? selectedIndex : options.length - 1;
          openListbox(findNextEnabledIndex(start, -1));
        } else {
          setActiveIndex((prev) => findNextEnabledIndex(prev - 1, -1));
        }
        break;
      }
      case 'Home': {
        if (!open) return;
        e.preventDefault();
        setActiveIndex(findNextEnabledIndex(0, 1));
        break;
      }
      case 'End': {
        if (!open) return;
        e.preventDefault();
        setActiveIndex(findNextEnabledIndex(options.length - 1, -1));
        break;
      }
      case 'Enter':
      case ' ': {
        e.preventDefault();
        if (!open) {
          openListbox();
        } else if (activeIndex >= 0) {
          commitOption(options[activeIndex]);
        } else {
          closeListbox(true);
        }
        break;
      }
      case 'Escape': {
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          e.nativeEvent.stopPropagation();
          closeListbox(true);
        }
        break;
      }
      case 'Tab': {
        if (open) {
          closeListbox(false);
        }
        break;
      }
    }
  };

  return (
    <div className={`${styles.field} ${className}`.trim()}>
      {label && (
        <label
          id={labelId}
          htmlFor={triggerId}
          className={labelClassName ?? 'field-label'}
        >
          {label}
        </label>
      )}

      <div ref={wrapperRef} className={styles.wrapper}>
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-labelledby={label ? labelId : undefined}
          aria-label={!label ? ariaLabel : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={errorId}
          aria-activedescendant={open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined}
          disabled={disabled}
          className={`${styles.trigger} ${error ? styles.triggerError : ''}`.trim()}
          onClick={() => {
            if (open) closeListbox(false);
            else openListbox();
          }}
          onKeyDown={handleKeyDown}
        >
          <span className={`${styles.valueText} ${isPlaceholder ? styles.placeholder : ''}`.trim()}>
            {displayLabel}
          </span>
          <span className={styles.chevron} aria-hidden="true">
            <ChevronDown size={16} />
          </span>
        </button>

        {open && (
          <ul
            id={listboxId}
            role="listbox"
            aria-labelledby={label ? labelId : undefined}
            aria-label={!label ? ariaLabel : undefined}
            className={styles.listbox}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  id={`${listboxId}-opt-${idx}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  className={[
                    styles.option,
                    isActive ? styles.optionActive : '',
                    isSelected ? styles.optionSelected : '',
                    opt.disabled ? styles.optionDisabled : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onMouseEnter={() => {
                    if (!opt.disabled) setActiveIndex(idx);
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                  }}
                  onClick={() => commitOption(opt)}
                >
                  <span className={styles.optionLabel}>{opt.label}</span>
                  {isSelected && <Check size={15} className={styles.checkIcon} aria-hidden="true" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {error && (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

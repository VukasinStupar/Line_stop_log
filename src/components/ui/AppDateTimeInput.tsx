import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { AppDateTimePicker } from "./AppDateTimePicker";
import { joinClassNames } from "./joinClassNames";
import { DATE_TIME_DISPLAY_PLACEHOLDER, formatLocalDateTimeDisplay } from "./localDateTimeValue";
import { useAppFieldDescription } from "./useAppFieldDescription";
import styles from "./AppDateTimeInput.module.css";

type AppDateTimeInputProps = {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  id?: string;
  testId?: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  clearable?: boolean;
  pickerTitle?: string;
  hint?: string;
  errorMessage?: string;
  className?: string;
  controlClassName?: string;
  onPickerOpen?: () => void;
  onPickerDismiss?: () => void;
};

export function AppDateTimeInput({
  label,
  value,
  onValueChange,
  id,
  testId,
  min,
  max,
  disabled,
  clearable,
  pickerTitle,
  hint,
  errorMessage,
  className,
  controlClassName,
  onPickerOpen,
  onPickerDismiss,
}: AppDateTimeInputProps) {
  const { controlId, hintId, errorId, hasError, controlAccessibilityProps } = useAppFieldDescription({
    id,
    hint,
    errorMessage,
  });
  const labelId = useId();
  const displayId = useId();
  const pickerId = useId();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const fieldRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const displayText = formatLocalDateTimeDisplay(value);
  const canClear = clearable === true && value !== "" && !disabled;

  useEffect(() => {
    if (!isPickerOpen) {
      return;
    }
    function dismissOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !fieldRef.current?.contains(event.target)) {
        setIsPickerOpen(false);
        onPickerDismiss?.();
      }
    }
    document.addEventListener("pointerdown", dismissOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", dismissOnOutsidePointer);
  }, [isPickerOpen, onPickerDismiss]);

  function togglePicker() {
    if (isPickerOpen) {
      dismissPicker();
      return;
    }
    onPickerOpen?.();
    setIsPickerOpen(true);
  }

  function dismissPicker() {
    setIsPickerOpen(false);
    triggerRef.current?.focus();
    onPickerDismiss?.();
  }

  function commitPickedValue(pickedValue: string) {
    setIsPickerOpen(false);
    triggerRef.current?.focus();
    onValueChange(pickedValue);
  }

  function clearValue() {
    onValueChange("");
    triggerRef.current?.focus();
  }

  function dismissWhenFocusLeaves(event: FocusEvent<HTMLDivElement>) {
    const nextFocusedElement = event.relatedTarget;
    if (isPickerOpen && nextFocusedElement instanceof Node && !event.currentTarget.contains(nextFocusedElement)) {
      setIsPickerOpen(false);
      onPickerDismiss?.();
    }
  }

  return (
    <div className={joinClassNames(styles.appDateTimeInputWrapper, className)}>
      <span id={labelId} className={styles.appDateTimeInputFieldLabel}>
        {label}
      </span>
      <div ref={fieldRef} onBlur={dismissWhenFocusLeaves} className={styles.appDateTimeInputField}>
        <div className={styles.appDateTimeInputControlRow}>
          <button
            ref={triggerRef}
            id={controlId}
            data-testid={testId}
            type="button"
            disabled={disabled}
            aria-labelledby={`${labelId} ${displayId}`}
            aria-haspopup="dialog"
            aria-expanded={isPickerOpen}
            aria-controls={isPickerOpen ? pickerId : undefined}
            onClick={togglePicker}
            className={joinClassNames(
              styles.appDateTimeInputBox,
              hasError && styles.appDateTimeInputBoxInvalid,
              disabled && styles.appDateTimeInputBoxDisabled,
              controlClassName,
            )}
            {...controlAccessibilityProps}
          >
            <span
              id={displayId}
              className={displayText === "" ? styles.appDateTimeInputPlaceholder : styles.appDateTimeInputValue}
            >
              {displayText === "" ? DATE_TIME_DISPLAY_PLACEHOLDER : displayText}
            </span>
            <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.appDateTimeInputCalendarIcon}>
              <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
              <path d="M3.5 10h17M8 3v4M16 3v4" />
            </svg>
          </button>
          {canClear && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={clearValue}
              className={styles.appDateTimeInputClearButton}
            >
              <span aria-hidden="true">&times;</span>
            </button>
          )}
        </div>
        {isPickerOpen && (
          <AppDateTimePicker
            pickerId={pickerId}
            title={pickerTitle ?? `Choose ${label.toLowerCase()}`}
            value={value}
            min={min}
            max={max}
            onCommit={commitPickedValue}
            onDismiss={dismissPicker}
          />
        )}
      </div>
      {hint && (
        <p id={hintId} className={styles.appDateTimeInputFieldHint}>
          {hint}
        </p>
      )}
      {hasError && (
        <p id={errorId} className={styles.appDateTimeInputFieldError}>
          {errorMessage}
        </p>
      )}
    </div>
  );
}

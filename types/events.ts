/**
 * --- filename: types/events.ts ---
 * Phase: 9
 * Status: New
 * Purpose: React event handler types for strict typing
 */

import type { ChangeEvent, FormEvent, MouseEvent, KeyboardEvent, FocusEvent } from 'react';

/**
 * Common HTML element types
 */
export type InputElement = HTMLInputElement;
export type TextAreaElement = HTMLTextAreaElement;
export type SelectElement = HTMLSelectElement;
export type ButtonElement = HTMLButtonElement;
export type FormElement = HTMLFormElement;
export type DivElement = HTMLDivElement;

/**
 * Input change event
 */
export type InputChangeEvent = ChangeEvent<InputElement>;

/**
 * TextArea change event
 */
export type TextAreaChangeEvent = ChangeEvent<TextAreaElement>;

/**
 * Select change event
 */
export type SelectChangeEvent = ChangeEvent<SelectElement>;

/**
 * Form submit event
 */
export type FormSubmitEvent = FormEvent<FormElement>;

/**
 * Button click event
 */
export type ButtonClickEvent = MouseEvent<ButtonElement>;

/**
 * Div click event
 */
export type DivClickEvent = MouseEvent<DivElement>;

/**
 * Generic keyboard event
 */
export type KeyboardEventHandler<T extends HTMLElement = HTMLElement> = KeyboardEvent<T>;

/**
 * Input focus event
 */
export type InputFocusEvent = FocusEvent<InputElement>;

/**
 * Input blur event
 */
export type InputBlurEvent = FocusEvent<InputElement>;

/**
 * Event handler function types
 */
export type InputChangeHandler = (event: InputChangeEvent) => void;
export type TextAreaChangeHandler = (event: TextAreaChangeEvent) => void;
export type SelectChangeHandler = (event: SelectChangeEvent) => void;
export type FormSubmitHandler = (event: FormSubmitEvent) => void;
export type ButtonClickHandler = (event: ButtonClickEvent) => void;
export type KeyboardHandler<T extends HTMLElement = HTMLElement> = (
	event: KeyboardEvent<T>
) => void;

/**
 * Custom event handler with value extraction
 */
export type ValueChangeHandler<T = string> = (value: T) => void;

/**
 * Async event handler (for API calls)
 */
export type AsyncEventHandler<E = FormSubmitEvent> = (event: E) => Promise<void>;

/**
 * Generic click handler without event (for buttons that don't need event)
 */
export type ClickHandler = () => void;

/**
 * Async click handler
 */
export type AsyncClickHandler = () => Promise<void>;
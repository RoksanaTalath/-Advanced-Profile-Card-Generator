/**
 * src/hooks/useLocalStorage.js
 * ─────────────────────────────────────────────
 * Custom hook that syncs state to localStorage.
 * Drop-in replacement for useState with persistence.
 *
 * Usage:
 *   const [draft, setDraft] = useLocalStorage("form-draft", initialValues);
 */

import { useState, useEffect } from "react";

const useLocalStorage = (key, initialValue) => {
  // Initialize state from localStorage (or fallback to initialValue)
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`useLocalStorage: could not read key "${key}"`, error);
      return initialValue;
    }
  });

  // Sync to localStorage whenever storedValue changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.warn(`useLocalStorage: could not write key "${key}"`, error);
    }
  }, [key, storedValue]);

  /**
   * Setter accepts a value OR an updater function (like React setState)
   */
  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
    } catch (error) {
      console.warn(`useLocalStorage: could not set key "${key}"`, error);
    }
  };

  /**
   * Clear this key from localStorage and reset to initialValue
   */
  const clearValue = () => {
    try {
      window.localStorage.removeItem(key);
      setStoredValue(initialValue);
    } catch (error) {
      console.warn(`useLocalStorage: could not clear key "${key}"`, error);
    }
  };

  return [storedValue, setValue, clearValue];
};

export default useLocalStorage;

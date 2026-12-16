'use client';

import { useEffect, useState } from 'react';

const TYPE_MS = 70;
const DELETE_MS = 35;
const HOLD_MS = 1800;
const GAP_MS = 300;

/**
 * The hero kicker, typing its words one after another: it holds a word,
 * erases it letter by letter, then types the next. The first word is
 * rendered whole on the server, so nothing jumps on load. It only runs
 * while `running` (the slide is showing, the carousel isn't paused and
 * motion is allowed); stopped, it keeps whatever word it was showing, completed.
 * Screen readers get every word once, in a hidden list; the moving text is
 * aria-hidden.
 */
export function TypedKicker({ words, running }: { words: readonly string[]; running: boolean }) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(words[0]?.length ?? 0);
  const [deleting, setDeleting] = useState(false);

  const word = words[index] ?? '';

  useEffect(() => {
    if (!running || words.length < 2) {
      // Stopped: finish the current word so it never rests half typed.
      setLength(word.length);
      setDeleting(false);
      return;
    }

    let delay: number;
    let next: () => void;
    if (!deleting && length === word.length) {
      delay = HOLD_MS;
      next = () => setDeleting(true);
    } else if (deleting && length > 0) {
      delay = DELETE_MS;
      next = () => setLength((value) => value - 1);
    } else if (deleting) {
      delay = GAP_MS;
      next = () => {
        setDeleting(false);
        setIndex((value) => (value + 1) % words.length);
      };
    } else {
      delay = TYPE_MS;
      next = () => setLength((value) => value + 1);
    }

    const id = window.setTimeout(next, delay);
    return () => window.clearTimeout(id);
  }, [running, words, word, length, deleting]);

  return (
    <p className="kicker hero__kicker">
      <span aria-hidden="true">// </span>
      <span className="visually-hidden">{words.join(', ')}</span>
      <span className="hero__typed" aria-hidden="true">
        {word.slice(0, length)}
      </span>
    </p>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { playTypewriterSound } from './soundSynth';

export default function TypewriterText({ text, onComplete }) {
  const [displayedText, setDisplayedText] = useState("");
  const timerRef = useRef(null);
  const indexRef = useRef(0);

  useEffect(() => {
    setDisplayedText("");
    indexRef.current = 0;
    if (timerRef.current) clearInterval(timerRef.current);

    const chars = Array.from(text);
    timerRef.current = setInterval(() => {
      if (indexRef.current < chars.length) {
        const nextChar = chars[indexRef.current];
        setDisplayedText((prev) => prev + nextChar);
        indexRef.current += 1;
        if (nextChar !== " " && nextChar !== "\n") {
          playTypewriterSound();
        }
      } else {
        clearInterval(timerRef.current);
        if (onComplete) onComplete();
      }
    }, 25);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [text]);

  return <span className="whitespace-pre-wrap font-typewriter tracking-wide leading-relaxed">{displayedText}</span>;
}
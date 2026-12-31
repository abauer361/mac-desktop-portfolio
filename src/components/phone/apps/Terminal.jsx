import { useLayoutEffect, useRef, useState } from "react";
import {
  help,
  ls,
  socials,
  languages,
  accomplishments,
  interests,
} from "../../apps/terminalCommands";
import { appLinkFor } from "../links";

const PROMPT = "andrew-iphone ~ % ";
const NEEDS_CD =
  "Try using cd before trying to access a certain file ie. cd socials";

const openInApps = (html) =>
  html.replace(/href="([^"]+)" target="_blank"/g, (link, url) => {
    const appLink = appLinkFor(url);
    return appLink ? `href="${appLink}"` : link;
  });

// Same commands and replies as the desktop's apps/Terminal.jsx
const replies = {
  help,
  ls,
  "cd socials": openInApps(socials),
  "cd languages": languages,
  "cd accomplishments": accomplishments,
  "cd interests": interests,
  "cd nuts": "Haha, nice.",
  "cd easter egg":
    "Honestly didn't think you'd get this far, you look at the source code?",
  cd: NEEDS_CD,
  socials: NEEDS_CD,
  languages: NEEDS_CD,
  accomplishments: NEEDS_CD,
  interests: NEEDS_CD,
  "": "",
};

const shortcuts = [
  "help",
  "ls",
  "cd socials",
  "cd languages",
  "cd accomplishments",
  "cd interests",
];

const Terminal = () => {
  const [lines, setLines] = useState([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useLayoutEffect(() => {
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines]);

  const run = (command) => {
    const reply =
      replies[command.trim().toLowerCase()] ??
      "Unknown command, try: <i>ls</i>";
    setLines([...lines, { command, reply }]);
    setInput("");
  };

  return (
    <div className="ph-terminal">
      <div
        className="ph-terminal-scroll"
        ref={scrollRef}
        onClick={(e) => {
          if (!e.target.closest("a")) inputRef.current.focus();
        }}
      >
        <p>
          To print available commands, type <u>help</u> or tap one below
        </p>
        <div role="log">
          {lines.map(({ command, reply }, i) => (
            <div key={i}>
              <p>
                {PROMPT}
                {command}
              </p>
              {/* Replies are fixed strings from terminalCommands.js, never
                  what the visitor typed */}
              <p dangerouslySetInnerHTML={{ __html: reply }} />
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
          }}
        >
          <span>{PROMPT}</span>
          {!input && <span className="terminal-cursor" aria-hidden="true" />}
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Terminal command"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="go"
          />
        </form>
      </div>
      <div className="ph-terminal-keys">
        {shortcuts.map((command) => (
          <button key={command} type="button" onClick={() => run(command)}>
            {command}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Terminal;

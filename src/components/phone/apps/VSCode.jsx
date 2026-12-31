import { useEffect, useState } from "react";
import {
  Atom,
  Braces,
  ChevronDown,
  ChevronRight,
  CodeXml,
  Github,
  Hash,
  Info,
} from "lucide-react";
import { NavStack } from "../ui";

const REPO = "https://github.com/abauer361/mac-desktop-portfolio";

// This site's own source, each file loaded when it is opened. Root files are
// named one by one so a private one can't end up in the build by accident.
const sources = import.meta.glob(
  [
    "/{README.md,index.html,package.json,tailwind.config.js,vite.config.js}",
    "/{api,src}/**/*.{js,jsx,css}",
  ],
  { query: "?raw", import: "default" }
);

const buildTree = () => {
  const root = { folders: {}, files: [] };
  for (const key of Object.keys(sources)) {
    const path = key.slice(1);
    const parts = path.split("/");
    const name = parts.pop();
    let folder = root;
    parts.forEach((part, i) => {
      folder.folders[part] ??= {
        path: parts.slice(0, i + 1).join("/"),
        folders: {},
        files: [],
      };
      folder = folder.folders[part];
    });
    folder.files.push({ path, name });
  }
  return root;
};
const tree = buildTree();

const fileIcons = {
  css: { icon: Hash, color: "#519aba" },
  html: { icon: CodeXml, color: "#e37933" },
  js: { text: "JS", color: "#cbcb41" },
  json: { icon: Braces, color: "#cbcb41" },
  jsx: { icon: Atom, color: "#61dafb" },
  md: { icon: Info, color: "#519aba" },
};
const extensionOf = (path) => path.split(".").pop();

const FileIcon = ({ path }) => {
  const type = fileIcons[extensionOf(path)];
  return (
    <span className="ph-file-icon" style={{ color: type.color }} aria-hidden="true">
      {type.icon ? <type.icon /> : type.text}
    </span>
  );
};

const CodeFile = ({ path }) => {
  const [lines, setLines] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    setHasFailed(false);
    Promise.all([sources[`/${path}`](), import("./highlight")])
      .then(([code, { highlightLines }]) => {
        if (isCurrent) setLines(highlightLines(code, extensionOf(path)));
      })
      .catch((error) => {
        console.error("Error loading file:", error);
        if (isCurrent) setHasFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [path, attempt]);

  if (hasFailed) {
    return (
      <div className="ph-code-error" role="alert">
        <p>This file didn&apos;t load.</p>
        <button
          type="button"
          className="ph-text-button"
          onClick={() => setAttempt(attempt + 1)}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <>
      <p className="ph-breadcrumb">{path.split("/").join(" › ")}</p>
      <pre className="ph-code" aria-busy={!lines}>
        <code>
          {lines?.map((line, i) => (
            // The highlighter escapes the source, so this is only its spans
            <span
              key={i}
              className="ph-line"
              dangerouslySetInnerHTML={{ __html: line || " " }}
            />
          ))}
        </code>
      </pre>
    </>
  );
};

const pageFor = (path) => ({
  id: path,
  title: path.split("/").pop(),
  content: <CodeFile key={path} path={path} />,
});

// Opens on the same file as the desktop's apps/VSCode.jsx
const initialPage = pageFor("src/components/Window.jsx");

const Folder = ({ folder, depth, expanded, onToggle, onOpen, currentId }) => {
  const indent = { paddingLeft: 14 + depth * 16 };
  return (
    <ul>
      {Object.entries(folder.folders)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, child]) => {
          const isOpen = expanded.has(child.path);
          return (
            <li key={child.path}>
              <button
                type="button"
                className="ph-tree-row"
                style={indent}
                aria-expanded={isOpen}
                onClick={() => onToggle(child.path)}
              >
                {isOpen ? (
                  <ChevronDown aria-hidden="true" />
                ) : (
                  <ChevronRight aria-hidden="true" />
                )}
                {name}
              </button>
              {isOpen && (
                <Folder
                  folder={child}
                  depth={depth + 1}
                  expanded={expanded}
                  onToggle={onToggle}
                  onOpen={onOpen}
                  currentId={currentId}
                />
              )}
            </li>
          );
        })}
      {[...folder.files]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((file) => (
          <li key={file.path}>
            <button
              type="button"
              className="ph-tree-row"
              style={indent}
              aria-current={file.path === currentId ? "true" : undefined}
              onClick={() => onOpen(pageFor(file.path))}
            >
              <FileIcon path={file.path} />
              {file.name}
            </button>
          </li>
        ))}
    </ul>
  );
};

const VSCode = () => {
  const [expanded, setExpanded] = useState(
    () => new Set(["src", "src/components"])
  );

  const toggle = (path) => {
    const next = new Set(expanded);
    if (!next.delete(path)) next.add(path);
    setExpanded(next);
  };

  return (
    <NavStack
      title="Explorer"
      className="ph-vscode"
      initialPage={initialPage}
      root={(openPage, currentId) => (
        <>
          <Folder
            folder={tree}
            depth={0}
            expanded={expanded}
            onToggle={toggle}
            onOpen={openPage}
            currentId={currentId}
          />
          <a
            className="ph-tree-row ph-repo-link"
            href={REPO}
            target="_blank"
            rel="noreferrer"
          >
            <Github aria-hidden="true" />
            View on GitHub
          </a>
        </>
      )}
    />
  );
};

export default VSCode;

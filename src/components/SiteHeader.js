import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Braces, CircleHelp, FileCode2, GitCompare, Github, Search, ShieldCheck, SquareTerminal } from "lucide-react";

const tabs = [
  ["editor", "Edit", FileCode2],
  ["compare", "Compare", GitCompare],
  ["query", "Query", SquareTerminal],
  ["redact", "Sanitize", ShieldCheck],
];

export default function SiteHeader({ active, change, commands, target = "/" }) {
  return <header className="site-header">
    <div className="site-row">
      <Link to={active ? "/about" : "/"} className="wordmark" aria-label={active ? "About JSONEditor" : "JSONEditor"}>
        <span><Braces size={22} strokeWidth={2.5}/></span>
        <strong>JSON<span>Editor</span></strong>
      </Link>
      {active && <nav aria-label="Workspace" className="sections">
        {tabs.map(([id,label,Icon]) => <button key={id} aria-pressed={id === active} onClick={() => change(id)}>
          <Icon size={16}/>{label}
        </button>)}
      </nav>}
      <div className="header-actions">
        {active && <button className="commands" onClick={commands} aria-label="Search commands and documents" title="Search commands and documents">
          <Search size={15}/><span>Commands</span><kbd>Ctrl K</kbd>
        </button>}
        <a href="https://github.com/shubhamashish33/json-comparator" target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><Github size={18}/></a>
        <Link to="/help" title="Help and keyboard shortcuts" aria-label="Help"><CircleHelp size={18}/></Link>
        {!active && <Link to={target} className="primary-link">Open workspace <ArrowUpRight size={16}/></Link>}
      </div>
    </div>
  </header>;
}

import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GitCompare, LockKeyhole } from "lucide-react";
import SiteHeader from "./components/SiteHeader";
import { WorkflowDemo } from "./components/WorkflowDemo";
import { toolPages } from "./pageMetadata";

export default function HomePage() {
  return <div className="public-site">
    <SiteHeader/>
    <main className="overview">
      <section className="intro">
        <p className="eyebrow"><LockKeyhole size={14}/> Processed in your browser</p>
        <h1>Read the JSON.<br/><em>See what changed.</em></h1>
        <p>Explore a response as code or a tree. Compare records by ID, query nested values and remove secrets before sharing.</p>
        <div className="intro-actions">
          <Link className="primary-link" to="/">Open editor <ArrowRight size={16}/></Link>
          <Link to="/compare?tab=compare"><GitCompare size={16}/> Compare JSON</Link>
        </div>
      </section>
      <WorkflowDemo/>
    </main>
    <nav className="guide-list" aria-label="JSON tool guides">
      {toolPages.map(page => <Link key={page.path} to={page.path}>{page.title.split(" — ")[0]}<ArrowRight size={15}/></Link>)}
    </nav>
  </div>;
}

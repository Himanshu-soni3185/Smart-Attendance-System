'use client';

import dynamic from "next/dynamic";
import "../src/sections/navigation-and-hero/style.css";
import "../src/sections/context-connectivity-and/style.css";
import "../src/sections/end-to-end-data-lifecycle/style.css";
import "../src/sections/closing-call-to-action/style.css";
import "../src/sections/footer/style.css";

const NavigationAndHero = dynamic(() => import("../src/sections/navigation-and-hero/App.js"), { ssr: false });
const ContextConnectivityAnd = dynamic(() => import("../src/sections/context-connectivity-and/App.js"), { ssr: false });
const EndToEndDataLifecycle = dynamic(() => import("../src/sections/end-to-end-data-lifecycle/App.js"), { ssr: false });
const ClosingCallToAction = dynamic(() => import("../src/sections/closing-call-to-action/App.js"), { ssr: false });
const Footer = dynamic(() => import("../src/sections/footer/App.js"), { ssr: false });

export default function LandingPage() {
  return (
    <>
      <div className="navigation-and-hero-root"><NavigationAndHero /></div>
      <div className="context-connectivity-and-root"><ContextConnectivityAnd /></div>
      <div className="end-to-end-data-lifecycle-root"><EndToEndDataLifecycle /></div>
      <div className="closing-call-to-action-root"><ClosingCallToAction /></div>
      <div className="footer-root"><Footer /></div>
    </>
  );
}

import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SpinningFilm } from "./SpinningFilm";

export function Footer() {
  return (
    <footer className="clean-footer">
      <div className="clean-footer-inner">
        <div className="footer-invitation">
          <div className="footer-invitation-copy">
            <h2>
              Put your knowledge
              <br />
              to work.
            </h2>
            <Link to="/access" className="footer-access">
              Get early access <ArrowUpRight size={20} />
            </Link>
          </div>
          <SpinningFilm />
        </div>
        <div className="footer-bottom">
          <Link to="/" className="footer-wordmark" aria-label="Mapple home">
            MAPPLE
          </Link>
          <nav aria-label="Footer">
            <Link to="/how-it-works">How it works</Link>
            <Link to="/sources">Sources</Link>
            <Link to="/trust">Trust</Link>
            <Link to="/pages">All pages</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

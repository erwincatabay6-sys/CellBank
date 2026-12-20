import { Link } from "react-router-dom";
import repairBench from "../../../assets/landing-repair-bench.webp";
import repairBenchSmall from "../../../assets/landing-repair-bench-small.webp";
import { ArrowRight, Ticket, Laptop, CircleCheck } from "../../../components/UiIcons.jsx";
import "../landing.css";

const steps = [
  {
    icon: Ticket,
    title: "Have your tracking code ready",
    description: "Use the code provided for your repair.",
  },
  {
    icon: Laptop,
    title: "Enter your tracking code",
    description: "Paste your code on the tracking page.",
  },
  {
    icon: CircleCheck,
    title: "View your repair status",
    description: "See the current status of your repair.",
  },
];

function LandingPage() {
  return (
    <div className="landing-page">
      <section className="landing-hero landing-container" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <h1 id="landing-title">
            Your repair updates, <span>all in one place.</span>
          </h1>
          <p>Check your device’s repair status using the tracking code provided by Cellbank.</p>
          <Link className="primary-action landing-track-link perimeter-highlight perimeter-highlight-loop" to="/track">
            <span className="perimeter-trail" aria-hidden="true" />
            Track Your Repair <ArrowRight size={20} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-hero-media perimeter-highlight">
          <img
            src={repairBench}
            srcSet={`${repairBenchSmall} 680w, ${repairBench} 1280w`}
            sizes="(max-width: 760px) 90vw, (max-width: 1500px) 50vw, 730px"
            width={1280}
            height={801}
            fetchPriority="high"
            alt="A technician repairing an opened smartphone at a workbench"
          />
        </div>
      </section>

      <section className="landing-steps" aria-labelledby="landing-steps-title">
        <div className="landing-container">
          <h2 id="landing-steps-title">How repair tracking works</h2>
          <ol role="list">
            {steps.map(({ icon: Icon, title, description }) => (
              <li key={title}>
                <div className="landing-step-icon">
                  <Icon size={28} />
                </div>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

export default LandingPage;

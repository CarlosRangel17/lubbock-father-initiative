import { lazy, Suspense, useState } from "react";
import EventsHub from "./components/EventsHub";
import FacilitatorSpotlight from "./components/FacilitatorSpotlight";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import IntakeSection from "./components/intake/IntakeSection";
import Newsletter from "./components/Newsletter";
import Resources from "./components/Resources";
import ScheduleMatrix from "./components/ScheduleMatrix";
import Testimonials from "./components/Testimonials";
import { allSlots } from "./data/content";
import { type IntakeTab } from "./lib/telemetry";
import { ThemeProvider } from "./lib/theme";

const ZoomDirectory = lazy(() => import("./components/ZoomDirectory"));

export default function App() {
  const [intakeTab, setIntakeTab] = useState<IntakeTab>("cohort_interest");
  const [pickedSession, setPickedSession] = useState<string>();

  const enroll = (slotId: string) => {
    const slot = allSlots.find((s) => s.id === slotId);
    setPickedSession(slot ? `${slot.day} ${slot.time}` : undefined);
    setIntakeTab("cohort_interest");
    document.getElementById("intake")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <ThemeProvider>
      <Header />
      <main>
        <Hero />
        <ScheduleMatrix onEnroll={enroll} />
        <FacilitatorSpotlight />
        <IntakeSection tab={intakeTab} onTabChange={setIntakeTab} pickedSession={pickedSession} />
        <EventsHub />
        <Testimonials />
        <Resources />
        <Suspense fallback={<div className="h-96" />}>
          <ZoomDirectory />
        </Suspense>
      </main>
      <Newsletter />
      <Footer />
    </ThemeProvider>
  );
}

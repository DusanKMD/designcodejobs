import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { detectSeniority, matchRole } from "@/lib/matching";
import type { Job } from "@/lib/types";

const software = "Build product UI in React and TypeScript. Partner with design in Figma and extend the design system.";

describe("matchRole", () => {
  it("publishes a UX engineer title", () => {
    const result = matchRole("Principal UX Engineer, Ads");
    expect(result.queue).toBe("publish");
    expect(result.titleFamily).toBe("ux-engineer");
    expect(result.confidence).toBeGreaterThanOrEqual(0.75);
  });

  it("publishes creative technologist, UI engineer, and design systems titles", () => {
    expect(matchRole("Creative Technologist").titleFamily).toBe("creative-technologist");
    expect(matchRole("UI Engineer").titleFamily).toBe("ui-engineer");
    expect(matchRole("Senior Frontend Platform Engineer, Design Systems").titleFamily).toBe("design-systems-engineer");
    expect(matchRole("Senior Software Engineer - Design Systems - Frontend").titleFamily).toBe("design-systems-engineer");
    expect(matchRole("Senior Software Engineer - Design Systems - Frontend").queue).toBe("publish");
    expect(matchRole("Design Technologist").queue).toBe("publish");
  });

  it("sends a bare design engineer title to review", () => {
    const result = matchRole("Design Engineer");
    expect(result.queue).toBe("review");
    expect(result.titleFamily).toBe("design-engineer");
  });

  it("publishes design engineer when the description is software", () => {
    const result = matchRole("Design Engineer", software);
    expect(result.queue).toBe("publish");
    expect(result.confidence).toBeGreaterThanOrEqual(0.75);
  });

  it("rejects mechanical, chip, and AV titles", () => {
    expect(matchRole("Mechanical Design Engineer").queue).toBe("reject");
    expect(matchRole("Physical Design Engineer").exclusions).toContain("physical design");
    expect(matchRole("ASIC Design Engineer").queue).toBe("reject");
    expect(matchRole("AV Design Engineer").queue).toBe("reject");
    expect(matchRole("Interior Design Technologist").queue).toBe("reject");
  });

  it("rejects a design engineer description that is hardware", () => {
    const result = matchRole("Design Engineer", "Own the mechanical design in SolidWorks and release drawings to manufacturing.");
    expect(result.queue).toBe("reject");
  });

  it("does not treat audio-product work as AV", () => {
    const result = matchRole("Product Design Engineer - Audio", software);
    expect(result.queue).toBe("publish");
    expect(result.exclusions).not.toContain("av");
  });

  it("ignores unrelated software engineering titles", () => {
    expect(matchRole("Staff Software Engineer, Backend").queue).toBe("reject");
  });

  it("rejects Oura hardware design engineer titles", () => {
    const product =
      "Own enclosure and mechanical design in SolidWorks and CAD. PCB, RF, and antenna prototype work across the hardware stack.";
    const antenna = "Design the antenna and RF front end. PCB layout, mechanical hardware, and a prototype.";
    const packaging = "Packaging design in SolidWorks and CAD. Mechanical hardware and prototype builds.";
    expect(matchRole("Senior Product Design Engineer", product).queue).toBe("reject");
    expect(matchRole("Staff Antenna Design Engineer", antenna).queue).toBe("reject");
    expect(matchRole("Staff Antenna Design Engineer", antenna).exclusions).toContain("antenna");
    expect(matchRole("Senior Packaging Product Design Engineer", packaging).queue).toBe("reject");
    expect(matchRole("Senior Packaging Product Design Engineer", packaging).exclusions).toContain("packaging");
  });

  it("still publishes software design engineer titles", () => {
    const react = "Build product UI in React and TypeScript. Work in Figma and extend the component library.";
    expect(matchRole("Design Engineer", react).queue).toBe("publish");
    expect(matchRole("Senior Design Engineer", react).queue).toBe("publish");
    expect(matchRole("Staff Design Engineer, Design Infrastructure", `${react} Storybook and Tailwind.`).queue).toBe("publish");
    expect(matchRole("Product Design Engineer", react).queue).toBe("publish");
    expect(matchRole("Creative Technologist", react).queue).toBe("publish");
    expect(matchRole("Design Engineer, Brand & Marketing", react).queue).toBe("publish");
  });

  it("does not count product design inside a product design engineer title as a software signal", () => {
    const bare = matchRole("Product Design Engineer");
    expect(bare.queue).not.toBe("publish");
    expect(bare.reasons).not.toContain("software terms in title");
  });

  it("rejects only the seeded Oura hardware role among active seed rows", () => {
    const jobs = JSON.parse(readFileSync("data/seed/jobs.json", "utf8")) as Job[];
    const dropped = jobs
      .filter((job) => job.status === "active" || job.status === "review")
      .filter((job) => matchRole(job.title, job.descriptionText || "").queue !== "publish")
      .map((job) => `${job.companyName} | ${job.title}`);
    expect(dropped).toEqual(["Oura | Senior Product Design Engineer"]);
  });

  it("maps internships separately from junior", () => {
    expect(detectSeniority("Design Engineer Internship")).toBe("internship");
    expect(detectSeniority("Junior Design Engineer")).toBe("junior");
    expect(detectSeniority("Manager, Design Engineering")).toBe("manager");
  });
});

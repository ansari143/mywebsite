// Score bands shared by the result page, the public share page, and its preview image.

export function guidance(percent: number) {
  if (percent >= 90) {
    return {
      label: "Excellent Match",
      message:
        "Excellent alignment. This stream looks strongly suitable for your current interest pattern and aptitude score.",
      badge: "bg-purple-100 text-purple-800",
      border: "border-purple-200",
    };
  }
  if (percent >= 80) {
    return {
      label: "Strong Match",
      message:
        "You have a strong foundation for this path. With focused effort, this stream can become a very good long-term option.",
      badge: "bg-blue-100 text-blue-800",
      border: "border-blue-200",
    };
  }
  if (percent >= 70) {
    return {
      label: "Good Potential",
      message:
        "You show positive potential here. Strengthen your basics and explore the pathway before finalizing your decision.",
      badge: "bg-green-100 text-green-800",
      border: "border-green-200",
    };
  }
  if (percent >= 60) {
    return {
      label: "Possible With Effort",
      message:
        "This path is possible, but it needs stronger fundamentals, more consistency, and careful planning before committing.",
      badge: "bg-yellow-100 text-yellow-800",
      border: "border-yellow-200",
    };
  }
  return {
    label: "Explore Alternatives",
    message:
      "This result suggests you should compare backup options as well. Use the guidance below to choose a more natural-fit direction.",
    badge: "bg-red-100 text-red-800",
    border: "border-red-200",
  };
}

export function readinessBand(percent: number) {
  if (percent >= 85) return "Ready to move ahead confidently";
  if (percent >= 70) return "Promising, but still needs planning";
  if (percent >= 60) return "Needs stronger basics before final decision";
  return "Better to compare other pathways first";
}

// Share links carry the score in the URL, so anything outside 0-100 is rejected.
export function parseShareScore(value: string): number | null {
  if (!/^\d{1,3}$/.test(value)) return null;
  const score = Number(value);
  return score <= 100 ? score : null;
}

export function shareResultPath(slug: string, percent: number): string {
  return `/r/${slug}/${Math.round(percent)}`;
}

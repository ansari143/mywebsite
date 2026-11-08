// "Ask Nisha" is on unless NEXT_PUBLIC_ASSISTANT_ENABLED is "false" (checked at build time).
export const ASSISTANT_ENABLED = process.env.NEXT_PUBLIC_ASSISTANT_ENABLED !== "false";

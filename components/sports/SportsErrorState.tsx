type SportsErrorStateProps = {
  message?: string;
};

export default function SportsErrorState({ message }: SportsErrorStateProps) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
      {message || "Sports data is temporarily unavailable. Please check again shortly."}
    </div>
  );
}

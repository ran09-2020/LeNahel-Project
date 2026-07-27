interface NewChatFABProps {
  onClick: () => void;
  isSimulator: boolean;
}

export function NewChatFAB({ onClick, isSimulator }: NewChatFABProps) {
  // Hide on desktop and during simulation
  if (isSimulator) return null;

  return (
    <button data-ev-id="ev_65247ae874"
    onClick={onClick}
    className="hidden max-md:flex fixed bottom-24 left-4 w-11 h-11 rounded-full bg-[#10b981] text-white shadow-lg items-center justify-center text-lg z-50 active:scale-95 transition-transform hover:bg-[#059669]"
    aria-label="שיחה חדשה"
    title="שיחה חדשה">

      <i data-ev-id="ev_106b5ae45a" className="fa-solid fa-comment-medical" />
    </button>);

}
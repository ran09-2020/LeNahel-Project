interface LoadingModalProps {
  isOpen: boolean;
  message: string;
}

export function LoadingModal({ isOpen, message }: LoadingModalProps) {
  if (!isOpen || !message) return null;

  return (
    <div data-ev-id="ev_824c1bdeeb"
    className="fixed inset-0 bg-black/50 flex items-center justify-center"
    style={{ zIndex: 3000 }}>

      <div data-ev-id="ev_34e166ce34" className="bg-transparent shadow-none flex flex-col items-center text-white">
        <div data-ev-id="ev_ba3ed84abd" className="inline-flex gap-1 px-5 py-3 bg-white rounded-2xl mb-4">
          <span data-ev-id="ev_a74497d4c9" className="w-2 h-2 bg-primary rounded-full animate-[typing_1.4s_infinite_ease-in-out_-0.32s]" />
          <span data-ev-id="ev_a2f0edd3c0" className="w-2 h-2 bg-primary rounded-full animate-[typing_1.4s_infinite_ease-in-out_-0.16s]" />
          <span data-ev-id="ev_a578e7db2f" className="w-2 h-2 bg-primary rounded-full animate-[typing_1.4s_infinite_ease-in-out]" />
        </div>
        <h3 data-ev-id="ev_c4169d6de6" className="text-lg font-semibold">{message}</h3>
      </div>
    </div>);

}
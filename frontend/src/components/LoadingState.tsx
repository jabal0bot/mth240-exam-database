interface LoadingStateProps {
  message?: string;
}

export default function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <div className="min-h-screen bg-paper-cream flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blueprint-navy/20 border-t-blueprint-navy rounded-full animate-spin mx-auto mb-4" />
        <p className="text-pencil-gray">{message}</p>
      </div>
    </div>
  );
}

export default function IntroVideo({ label }: { label?: string }) {
  // The VS Code webview does not decode AAC audio, so the narrated tour is browser-only.
  if ((window as { __ACR_VSCODE?: boolean }).__ACR_VSCODE) return null;
  return (
    <figure className="intro-video">
      {label && <div className="modal__section-label">{label}</div>}
      {/* preload="metadata" shows frame 0, which is the baked poster */}
      <video controls preload="metadata" playsInline src="/api/intro-video" aria-label="Agentic Code Reviewer tour, 49 seconds, with narration" />
      <figcaption>49 second tour: what the reviewers do and how you decide what the agent fixes.</figcaption>
    </figure>
  );
}

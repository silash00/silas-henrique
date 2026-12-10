/**
 * Two dashed vertical guides framing the content column, like the
 * construction lines on a technical drawing. Desktop only.
 */
export default function BlueprintGuides() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-30 hidden lg:block"
    >
      <div className="mx-auto h-full w-full max-w-7xl px-6">
        <div className="guide-dashed h-full opacity-80" />
      </div>
    </div>
  );
}

/**
 * 區塊標題（Style Guide 7. Section Heading）：36px、置中、黑色，
 * hover 時文字變深棕色（Interaction Principles 的 Text Hover）。
 */
export default function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="px-5 py-1 text-center text-h1 text-black transition-colors hover:text-brown">
      {children}
    </h2>
  );
}

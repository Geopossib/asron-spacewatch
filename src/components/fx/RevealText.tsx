export default function RevealText({ text }: { text: string }) {
  return <>{text.split(" ").map((w, i) => <span key={i} className="word-rise" style={{ animationDelay: `${i * 70}ms` }}>{w}&nbsp;</span>)}</>;
}

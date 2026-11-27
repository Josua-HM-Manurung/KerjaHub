import { parseRichText } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("space-y-3 text-[15px] leading-relaxed text-slate-700", className)}>
      {parseRichText(text).map((block, index) => {
        if (block.type === "h") {
          return (
            <h3 key={index} className="pt-2 font-bold text-ink">
              {block.text}
            </h3>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="space-y-2">
              {block.items.map((item, i) => (
                <li key={i} className="flex gap-3">
                  <span aria-hidden className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="whitespace-pre-line">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

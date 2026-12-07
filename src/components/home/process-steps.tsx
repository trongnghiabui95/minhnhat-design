import type { ProcessStep } from "@/lib/data/home";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/home/section-heading";

/** Quy trình làm việc 6 bước: Tiếp nhận → Khảo sát → Concept → Phối cảnh 3D → Hồ sơ kỹ thuật → Thi công. */
export function ProcessSteps({ steps }: { steps: ProcessStep[] }) {
  return (
    <section aria-labelledby="process-title" className="border-t border-line py-section">
      <div className="container-site">
        <SectionHeading
          id="process-title"
          eyebrow="Quy trình làm việc"
          title={`${steps.length} bước, rõ ràng từ đầu đến khi bàn giao`}
          description="Gia chủ luôn biết công trình đang ở đâu, việc gì tiếp theo và cần quyết định điều gì."
        />
        <ol className="mt-12 grid border-t border-line sm:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal
              as="li"
              key={step.title}
              delay={(i % 3) * 0.06}
              className="border-b border-line py-8 sm:px-6 sm:odd:border-r sm:odd:pl-0 lg:border-r lg:px-8 lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-child(3n)]:pr-0 lg:[&:nth-child(3n+1)]:pl-0"
            >
              <span className="font-heading text-sm font-light tracking-brand-tight text-walnut-ink">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-heading text-base font-medium tracking-brand-tight text-ink uppercase">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{step.description}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

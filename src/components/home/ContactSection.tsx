import { Button } from "@/components/ui/Button";
import { Parallax, Reveal } from "@/components/ui/Reveal";

export function ContactSection() {
  return (
    <section
      aria-labelledby="contact-title"
      className="px-3 pb-3 md:px-5 md:pb-5"
    >
      <div className="scope-dark relative isolate overflow-hidden rounded-[28px] border border-line/70 bg-deep md:rounded-[34px]">
        <Parallax
          amount={16}
          className="pointer-events-none absolute inset-x-0 -bottom-[45%] -z-10 mx-auto aspect-square w-[min(150%,1300px)] rounded-full bg-[radial-gradient(circle,rgba(244,91,25,0.5)_0%,rgba(164,59,13,0.24)_32%,rgba(74,30,12,0.1)_52%,transparent_70%)]"
        />

        <Reveal className="shell flex flex-col items-center py-24 text-center md:py-36 lg:py-44">
          <h2
            id="contact-title"
            data-reveal
            className="font-display text-[clamp(2.75rem,8.4vw,7.5rem)] font-medium leading-[0.98] tracking-[-0.05em]"
          >
            Let&rsquo;s Build
            <br />
            Something Great.
          </h2>
          <p data-reveal className="lead mt-8 max-w-[38rem] text-foreground/80!">
            Have a project in mind? Whether it&rsquo;s a new website, an online
            store or a custom software solution, let&rsquo;s talk about how
            Nexium44 can help.
          </p>
          <div
            data-reveal
            className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row"
          >
            <Button href="/contact">Start Your Project</Button>
            <Button href="/contact" variant="outline" arrow={false}>
              Contact Us
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

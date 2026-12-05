"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { SERVICES, ServiceItem } from "@/data/portfolio";
import { fetchServicesFromFirestore } from "@/lib/portfolioStore";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ServicesSection() {
  const [services, setServices] = useState<ServiceItem[]>(SERVICES);

  useEffect(() => {
    let active = true;
    fetchServicesFromFirestore()
      .then((remote) => {
        if (active && remote) setServices(remote);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  return (
    <section
      id="services"
      className="py-20 sm:py-28 border-b border-[rgba(239,233,222,0.08)]"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          <div className="lg:col-span-5 lg:sticky lg:top-24 self-start">
            <h2 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.02em] leading-[1.08] text-ink">
              What I do
            </h2>
            <p className="mt-4 text-[15px] text-ink-secondary leading-relaxed max-w-[38ch]">
              End-to-end post-production across narrative pacing, motion
              graphics, 3D camera integration, and thumbnail packaging.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-[rgba(239,233,222,0.08)] border-t border-b border-[rgba(239,233,222,0.08)]">
            {services.map((service, idx) => (
              <motion.div
                key={service.number}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE }}
                className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6"
              >
                <div className="sm:col-span-2 font-mono text-xs text-ink-muted tabular-nums pt-1">
                  {service.number}
                </div>

                <div className="sm:col-span-10">
                  <h3 className="text-xl font-medium text-ink">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-[15px] text-ink-secondary leading-relaxed">
                    {service.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink-muted">
                    {service.deliverables.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

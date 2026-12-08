import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

const ServiceDetailModal = ({ service, open, onOpenChange }) => {
  if (!service) return null;

  const Icon = service.icon;
  const detailContent = service.detailContent;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[calc(100%-2rem)] p-0 journal-dialog">
        <DialogHeader className="relative flex flex-row items-center gap-4 space-y-0 px-6 py-5 bg-gradient-to-r from-slate-700/60 to-transparent border-b border-slate-600/50">
          <div
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${service.color} flex items-center justify-center shrink-0 shadow-lg ring-2 ring-white/10`}
          >
            <Icon className="w-7 h-7 text-white" />
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight text-white pr-12">
            {service.title}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-3 top-3 rounded-full text-slate-400 hover:text-white hover:bg-slate-600/50 h-9 w-9"
            onClick={() => onOpenChange(false)}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </Button>
        </DialogHeader>

        <DialogDescription className="sr-only">{service.description}</DialogDescription>
        <div className="overflow-y-auto flex-1 min-h-0 px-6 py-5 space-y-5">
          {!detailContent ? (
            <p className="text-slate-400 text-base leading-relaxed">
              More details coming soon.
            </p>
          ) : (
            detailContent.sections.map((section, idx) => (
              <div
                key={idx}
                className={`relative rounded-xl bg-slate-700/40 border border-slate-600/40 p-5 pl-6 space-y-3.5 shadow-sm overflow-hidden`}
              >
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b ${service.color} opacity-90`}
                  aria-hidden
                />
                {section.heading && (
                  <h4 className="text-base font-semibold tracking-tight text-slate-100">
                    {section.heading}
                  </h4>
                )}
                {section.paragraphs?.map((p, i) => (
                  <p key={i} className="text-slate-300 text-[15px] leading-[1.65]">
                    {p}
                  </p>
                ))}
                {section.bullets?.length > 0 && (
                  <ul className="space-y-2.5 list-none">
                    {section.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex gap-3 text-slate-300 text-[15px] leading-[1.6]"
                      >
                        <span
                          className={`mt-1.5 w-1.5 h-1.5 rounded-full bg-gradient-to-r ${service.color} shrink-0`}
                          aria-hidden
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {section.examples?.length > 0 && (
                  <div className="space-y-4 pt-1">
                    {section.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-lg border border-slate-600/40 bg-slate-800/50 p-3.5 space-y-1.5"
                      >
                        <div className="font-semibold text-slate-100 text-[15px]">
                          {ex.tool}
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed">
                          <span className="text-slate-400">Why: </span>
                          {ex.why}
                        </p>
                        <p className="text-slate-300 text-sm leading-relaxed">
                          <span className="text-slate-400">Improvement: </span>
                          {ex.improvement}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {section.resources?.length > 0 && (
                  <div className="space-y-3 pt-1">
                    {section.resources.map((res, i) => (
                      <a
                        key={i}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-lg border border-slate-600/40 bg-slate-800/50 p-3.5 hover:border-blue-500/50 hover:bg-slate-700/50 transition-colors"
                      >
                        <span className="font-semibold text-blue-200 hover:text-white text-[15px]">
                          {res.name}
                        </span>
                        {res.description && (
                          <p className="text-slate-400 text-sm leading-relaxed mt-1">
                            {res.description}
                          </p>
                        )}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceDetailModal;

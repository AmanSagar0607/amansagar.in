"use client";

import React, { useEffect, useState } from 'react';
import { Technology } from "@/types/project";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { validateTechnologies } from "@/lib/tech-utils";
import { Code, Wrench, Palette } from "@/components/icons";
import { TechnologyMark } from "@/components/technology-mark";

interface TechStackProps {
  technologies: (Technology | string)[] | undefined;
  developmentTools?: (Technology | string)[] | undefined;
  designTools?: (Technology | string)[] | undefined;
  className?: string;
  fetchFromGithub?: boolean;
  githubUrl?: string;
}

export function TechStack({ 
  technologies: initialTechnologies = [], 
  developmentTools = [],
  designTools = [],
  className, 
  fetchFromGithub = false, 
  githubUrl 
}: TechStackProps) {
  const [techItems, setTechItems] = useState<Technology[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadTechnologies = async () => {
      try {
        // Only process main technologies for GitHub fetching
        let techs = [...(initialTechnologies || [])];
        
        if (fetchFromGithub && githubUrl) {
          try {
            const repoUrl = new URL(githubUrl);
            if (repoUrl.hostname === 'github.com') {
              const packageJsonUrl = `https://raw.githubusercontent.com${repoUrl.pathname}/main/package.json`;
              const response = await fetch(packageJsonUrl);
              if (response.ok) {
                const packageJson = await response.json();
                const deps = {
                  ...(packageJson.dependencies || {}),
                  ...(packageJson.devDependencies || {})
                };
                techs = [...techs, ...Object.keys(deps)];
              }
            }
          } catch (error) {
            console.error('Error fetching from GitHub:', error);
          }
        }

        const validated = validateTechnologies(techs);
        setTechItems(validated);
      } catch (error) {
        console.error('Error loading technologies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTechnologies();
  }, [fetchFromGithub, githubUrl, initialTechnologies]);

  // Show compact skeleton loader while loading
  if (isLoading) {
    return (
      <div className={cn("flex flex-wrap gap-2", className)}>
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="h-6 w-20 rounded-md" />
        ))}
      </div>
    );
  }

  if (!techItems.length && !developmentTools.length && !designTools.length) return null;

  const getIcon = (tech: Technology) => (
    <TechnologyMark
      name={tech.name}
      fallback={<span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-[4px] border border-current text-[8px] leading-none">{tech.name.split(/\s+/).map((word) => word[0]).join("").slice(0, 2)}</span>}
    />
  );

  const renderTechItems = (items: (Technology | string)[], section: 'tech' | 'dev' | 'design') => {
    const validatedItems = validateTechnologies(items);
    if (validatedItems.length === 0) return null;

    const sectionConfig = {
      tech: {
        title: 'Technologies',
        bg: 'bg-neutral-100 dark:bg-neutral-800',
        hoverBg: 'hover:bg-neutral-200 dark:hover:bg-neutral-700',
        text: 'text-neutral-700 dark:text-neutral-300',
        icon: <Code className="w-3.5 h-3.5" />
      },
      dev: {
        title: 'Development Tools',
        bg: 'bg-neutral-100 dark:bg-neutral-800',
        hoverBg: 'hover:bg-neutral-200 dark:hover:bg-neutral-700',
        text: 'text-neutral-700 dark:text-neutral-300',
        icon: <Wrench className="w-3.5 h-3.5" />
      },
      design: {
        title: 'Design Tools',
        bg: 'bg-neutral-100 dark:bg-neutral-800',
        hoverBg: 'hover:bg-neutral-200 dark:hover:bg-neutral-700',
        text: 'text-neutral-700 dark:text-neutral-300',
        icon: <Palette className="w-3.5 h-3.5" />
      }
    };

    const config = sectionConfig[section];

    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
          {config.icon}
          <span>{config.title}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <TooltipProvider>
            {validatedItems.map((item, index) => (
              <Tooltip key={`${section}-${item.name}-${index}`}>
                <TooltipTrigger asChild>
                  <div
                    tabIndex={0}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-colors cursor-default",
                      config.bg,
                      config.hoverBg,
                      config.text
                    )}
                  >
                    {getIcon(item)}
                    <span>{item.name}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent className="stack-tip" sideOffset={8} showArrow={false}>
                  <p className="capitalize">
                    {item.category || (section === 'design' ? 'Design' : section === 'dev' ? 'Development' : 'Technology')}
                  </p>
                </TooltipContent>
              </Tooltip>
            ))}
          </TooltipProvider>
        </div>
      </div>
    );
  };

  return (
    <div className={cn("space-y-4", className)}>
      {techItems.length > 0 && renderTechItems(
        techItems.filter(tech => 
          !designTools.some(dt => 
            (typeof dt === 'string' ? dt : dt.name).toLowerCase() === tech.name.toLowerCase()
          )
        ), 
        'tech'
      )}
      {developmentTools.length > 0 && renderTechItems(developmentTools, 'dev')}
      {designTools.length > 0 && renderTechItems(designTools, 'design')}
    </div>
  );
}

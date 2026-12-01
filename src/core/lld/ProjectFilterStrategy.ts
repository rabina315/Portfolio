import type { Project, ProjectCategory } from "@/data/portfolioData";

export type ProjectFilterKey = ProjectCategory | "all";

export interface IProjectFilterStrategy {
  readonly key: ProjectFilterKey;
  readonly label: string;
  filter(projects: readonly Project[]): Project[];
}

export class AllProjectsStrategy implements IProjectFilterStrategy {
  readonly key = "all" as const;
  readonly label = "all projects";

  filter(projects: readonly Project[]): Project[] {
    return [...projects];
  }
}

export class AiProjectsStrategy implements IProjectFilterStrategy {
  readonly key = "ai" as const;
  readonly label = "ai / rag";

  filter(projects: readonly Project[]): Project[] {
    return projects.filter((project) => project.category === "ai");
  }
}

export class SystemsProjectsStrategy implements IProjectFilterStrategy {
  readonly key = "systems" as const;
  readonly label = "systems";

  filter(projects: readonly Project[]): Project[] {
    return projects.filter((project) => project.category === "systems");
  }
}

export class FullstackProjectsStrategy implements IProjectFilterStrategy {
  readonly key = "fullstack" as const;
  readonly label = "fullstack / lld";

  filter(projects: readonly Project[]): Project[] {
    return projects.filter((project) => project.category === "fullstack");
  }
}

/**
 * Context for the Project Filter Strategy Pattern.
 * Swap algorithms at runtime without rewriting `projects` command logic.
 */
export class ProjectFilterContext {
  constructor(private strategy: IProjectFilterStrategy = new AllProjectsStrategy()) {}

  setStrategy(strategy: IProjectFilterStrategy): void {
    this.strategy = strategy;
  }

  current(): IProjectFilterStrategy {
    return this.strategy;
  }

  apply(projects: readonly Project[]): Project[] {
    return this.strategy.filter(projects);
  }
}

const STRATEGIES: readonly IProjectFilterStrategy[] = [
  new AllProjectsStrategy(),
  new AiProjectsStrategy(),
  new SystemsProjectsStrategy(),
  new FullstackProjectsStrategy(),
];

export function resolveProjectFilterStrategy(
  key: string,
): IProjectFilterStrategy | null {
  const normalized = key.trim().toLowerCase();
  return STRATEGIES.find((strategy) => strategy.key === normalized) ?? null;
}

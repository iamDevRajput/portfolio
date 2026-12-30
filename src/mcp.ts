import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { portfolioData } from "./data/portfolio.js";

function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function createPortfolioMcpServer(): McpServer {
  const server = new McpServer({
    name: portfolioData.server.slug,
    version: portfolioData.server.version,
  });

  server.tool(
    "get_profile",
    "Get bio, role, location, availability, and contact links for this portfolio.",
    {},
    async () => {
      return jsonResult({
        name: portfolioData.identity.fullName,
        role: portfolioData.identity.role,
        location: portfolioData.identity.location,
        availability: portfolioData.identity.availability,
        bio: portfolioData.bio,
        contact: portfolioData.contact,
      });
    }
  );

  server.tool(
    "list_projects",
    "List portfolio projects, optionally filtered by technology or stack keyword.",
    {
      stack: z
        .string()
        .optional()
        .describe("Optional technology filter (e.g. 'TypeScript', 'Python', 'React')"),
    },
    async ({ stack }) => {
      const needle = stack?.trim().toLowerCase();
      const projects = needle
        ? portfolioData.projects.filter(
            (p) =>
              p.stack.some((s) => s.toLowerCase().includes(needle)) ||
              p.name.toLowerCase().includes(needle) ||
              p.description.toLowerCase().includes(needle)
          )
        : portfolioData.projects;

      return jsonResult({
        count: projects.length,
        filter: stack ?? null,
        projects: projects.map((p) => ({
          id: p.id,
          name: p.name,
          tagline: p.tagline,
          stack: p.stack,
          links: p.links,
        })),
      });
    }
  );

  server.tool(
    "get_project_details",
    "Get full architecture, impact, and links for a specific project by ID or name.",
    {
      query: z.string().describe("Project ID or partial project name"),
    },
    async ({ query }) => {
      const needle = query.trim().toLowerCase();
      const match = portfolioData.projects.find(
        (p) => p.id.toLowerCase() === needle || p.name.toLowerCase().includes(needle)
      );

      if (!match) {
        return jsonResult({
          found: false,
          message: `No project matched "${query}".`,
          availableIds: portfolioData.projects.map((p) => p.id),
        });
      }

      return jsonResult({ found: true, project: match });
    }
  );

  server.tool(
    "get_experience",
    "Get work experience timeline, roles, highlights, and tech stack.",
    {},
    async () => {
      return jsonResult({
        count: portfolioData.experience.length,
        experience: portfolioData.experience,
      });
    }
  );

  server.tool(
    "get_skills",
    "Get technical skills grouped by category, optionally filtered by category name.",
    {
      category: z.string().optional().describe("Optional category filter (e.g. 'Languages')"),
    },
    async ({ category }) => {
      const needle = category?.trim().toLowerCase();
      const groups = needle
        ? portfolioData.skills.filter((g) => g.category.toLowerCase().includes(needle))
        : portfolioData.skills;

      return jsonResult({
        categories: groups,
      });
    }
  );

  server.tool(
    "get_education",
    "Get educational background and degrees.",
    {},
    async () => {
      return jsonResult({
        education: portfolioData.education,
      });
    }
  );

  server.tool(
    "search_portfolio",
    "Search across bio, projects, experience, skills, and education for any keyword.",
    {
      query: z.string().min(1).describe("Keyword to search across the portfolio"),
    },
    async ({ query }) => {
      const needle = query.trim().toLowerCase();

      const matchingProjects = portfolioData.projects.filter((p) =>
        JSON.stringify(p).toLowerCase().includes(needle)
      );
      const matchingExperience = portfolioData.experience.filter((e) =>
        JSON.stringify(e).toLowerCase().includes(needle)
      );
      const matchingSkills = portfolioData.skills.filter((s) =>
        JSON.stringify(s).toLowerCase().includes(needle)
      );
      const bioMatches = JSON.stringify(portfolioData.bio).toLowerCase().includes(needle);

      return jsonResult({
        query,
        bioMatch: bioMatches ? portfolioData.bio : null,
        projects: matchingProjects,
        experience: matchingExperience,
        skills: matchingSkills,
      });
    }
  );

  return server;
}

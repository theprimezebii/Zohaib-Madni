import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  subject: z.string().min(2).max(150).optional().default("Portfolio Inquiry"),
  body: z.string().min(10).max(5000),
});

export const projectSchema = z.object({
  title: z.string().min(2).max(120),
  slug: z.string().min(2).max(120),
  category: z.string().min(2).max(60),
  folderPath: z.string().trim().optional().default(""),
  folderOrders: z.record(z.string(), z.number().int()).optional().default({}),
  summary: z.string().min(5).max(300),
  description: z.string().optional().default(""),
  techStack: z.array(z.string()).default([]),
  liveUrl: z.string().optional().default(""),
  repoUrl: z.string().optional().default(""),
  coverImage: z.string().optional().default(""),
  featured: z.boolean().default(false),
  status: z.enum(["Live", "Active", "Archived"]).default("Live"),
  order: z.number().int().default(0),
});

export const blogSchema = z.object({
  title: z.string().min(3).max(160),
  slug: z.string().min(3).max(160),
  excerpt: z.string().min(10).max(400),
  content: z.string().min(20),
  coverImage: z.string().optional().default(""),
  category: z.string().default("Cybersecurity"),
  folderPath: z.string().trim().optional().default(""),
  tags: z.array(z.string()).default([]),
  readTime: z.string().default("5 min read"),
  published: z.boolean().default(false),
  seoTitle: z.string().optional().default(""),
  seoDescription: z.string().optional().default(""),
});

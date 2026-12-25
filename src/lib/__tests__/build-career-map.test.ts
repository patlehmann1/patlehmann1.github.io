import { CAREER_STOPS } from "@/content/career";
import { getAllPosts, getPostBySlug } from "../blog";
import { buildCareerMap } from "../build-career-map";
import { COLUMN_COUNT } from "../career-map";

describe("buildCareerMap", () => {
  const posts = getAllPosts();
  const layout = buildCareerMap(CAREER_STOPS, posts);

  it("draws ground that never drops from left to right", () => {
    expect(layout.ground).toHaveLength(COLUMN_COUNT);
    layout.ground.slice(1).forEach((height, index) => {
      expect(height).toBeGreaterThanOrEqual(layout.ground[index]);
    });
  });

  it("puts every stop on level ground", () => {
    layout.stops.forEach(({ column }) => {
      expect(layout.ground[column - 2]).toBe(layout.ground[column]);
      expect(layout.ground[column + 2]).toBe(layout.ground[column]);
    });
  });

  it("returns closed terrain and an open ridge line", () => {
    expect(layout.areaPath).toMatch(/^M0,.*Z$/);
    expect(layout.ridgePath).toMatch(/^M0,/);
    expect(layout.ridgePath).not.toContain("Z");
  });

  it("gives every post a star in the sky without overlapping tap targets", () => {
    expect(layout.stars).toHaveLength(posts.length);
    layout.stars.forEach((star, index) => {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThanOrEqual(100);
      layout.stars.slice(index + 1).forEach((other) => {
        const distance = Math.hypot((star.x - other.x) * 11, star.y - other.y);
        expect(distance).toBeGreaterThan(20);
      });
    });
  });

  it("lays out the same map every time", () => {
    expect(buildCareerMap(CAREER_STOPS, posts)).toEqual(layout);
  });

  it("handles having no posts", () => {
    expect(buildCareerMap(CAREER_STOPS, []).stars).toEqual([]);
  });

  it("links every stop to a post that exists", () => {
    CAREER_STOPS.forEach(({ postSlug }) => expect(getPostBySlug(postSlug)).not.toBeNull());
  });
});

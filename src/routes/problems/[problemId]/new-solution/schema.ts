import * as v from "valibot";

export const SolutionSchema = v.object({
  resources: v.pipe(
    v.array(
      v.object({
        sourceUrl: v.pipe(
          v.string(),
          v.trim(),
          v.url("Enter a valid URL."),
          // blocks javascript: links
          v.regex(/^https?:\/\//i, "The URL must start with http:// or https://.")
        ),
        sourceExcerpt: v.pipe(
          v.string("Enter what worked."),
          v.trim(),
          v.nonEmpty("Enter what worked."),
          v.maxLength(2000, "Keep it under 2000 characters.")
        )
      })
    ),
    v.minLength(1, "Add at least one source."),
    v.maxLength(10, "Add at most 10 sources.")
  )
});

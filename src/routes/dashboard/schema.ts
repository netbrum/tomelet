import * as v from "valibot";

export const ProblemSchema = v.object({
  name: v.pipe(
    v.string("Enter a title."),
    v.trim(),
    v.nonEmpty("Enter a title."),
    v.maxLength(150, "Keep it under 150 characters.")
  ),
  description: v.pipe(
    v.string("Describe the problem."),
    v.trim(),
    v.nonEmpty("Describe the problem."),
    v.maxLength(2000, "Keep it under 2000 characters.")
  ),
  category: v.pipe(
    v.string("Choose a category"),
    v.trim(),
    v.nonEmpty("Describe the problem."),
    v.maxLength(40, "Keep it under 40 characters.")
  )
});

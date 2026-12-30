import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { applyFieldErrors } from "../utils/apiError.js";
import { today } from "../utils/date.js";

const split = (text, separator) => text.split(separator).map((s) => s.trim()).filter(Boolean);

// The limits match the Backend validation.
const schema = z.object({
  title: z.string().trim().min(3, "Enter a title").max(150, "Maximum 150 characters"),
  description: z.string().trim().min(20, "Describe the opportunity (at least 20 characters)").max(5000, "Maximum 5000 characters"),
  city: z.string().trim().min(2, "Enter the city").max(100, "Maximum 100 characters"),
  major: z.string().trim().min(2, "Enter the major").max(150, "Maximum 150 characters"),
  skills: z.string().transform((text) => split(text, ",")).pipe(
    z.array(z.string().max(80, "Each skill can have at most 80 characters"))
      .min(1, "Add at least one skill").max(50, "Maximum 50 skills")
  ),
  requirements: z.string().transform((text) => split(text, "\n")).pipe(
    z.array(z.string().max(500, "Each requirement can have at most 500 characters"))
      .min(1, "Add at least one requirement").max(50, "Maximum 50 requirements")
  ),
  duration: z.string().trim().min(1, "Enter the duration").max(100, "Maximum 100 characters"),
  deadline: z.string().min(1, "Choose the last date to apply")
    .refine((date) => !date || date >= today(), "The date cannot be in the past"),
});

const FIELDS = Object.keys(schema.shape);

// An error inside a list belongs to one item, so look for the first message.
function FieldError({ error }) {
  const message = error?.message || (Array.isArray(error) && error.find(Boolean)?.message);
  return message ? <span className="err">{message}</span> : null;
}

// Reusable form used by both Add Opportunity and Edit Opportunity.
export default function OpportunityForm({ defaultValues, onSubmit, submitLabel, message }) {
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const submit = async (data) => {
    setFailure("");
    try {
      await onSubmit(data);
    } catch (error) {
      setFailure(applyFieldErrors(error, FIELDS, setError));
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit(submit)} noValidate>
      <label className="fld">Title
        <input {...register("title")} />
        <FieldError error={errors.title} />
      </label>
      <label className="fld">Description
        <textarea rows="4" {...register("description")} />
        <FieldError error={errors.description} />
      </label>
      <label className="fld">City
        <input placeholder="Ramallah" {...register("city")} />
        <FieldError error={errors.city} />
      </label>
      <label className="fld">Major
        <input placeholder="Computer Science" {...register("major")} />
        <FieldError error={errors.major} />
      </label>
      <label className="fld">Required skills (separated by commas)
        <input placeholder="React, JavaScript, CSS" {...register("skills")} />
        <FieldError error={errors.skills} />
      </label>
      <label className="fld">Requirements (one per line)
        <textarea rows="4" {...register("requirements")} />
        <FieldError error={errors.requirements} />
      </label>
      <label className="fld">Duration
        <input placeholder="3 months" {...register("duration")} />
        <FieldError error={errors.duration} />
      </label>
      <label className="fld">Apply by
        <input type="date" min={today()} {...register("deadline")} />
        <FieldError error={errors.deadline} />
      </label>
      <button className="btn" disabled={isSubmitting}>{isSubmitting ? "Saving…" : submitLabel}</button>
      {message && !failure && <div className="ok-msg" role="status">{message}</div>}
      {failure && <div className="err" role="alert">{failure}</div>}
    </form>
  );
}

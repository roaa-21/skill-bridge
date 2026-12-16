import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  title: z.string().min(3, "Enter a title"),
  description: z.string().min(20, "Describe the opportunity (at least 20 characters)"),
  skills: z.string().min(2, "Add at least one skill"),
  duration: z.string().min(1, "Enter the duration"),
  deadline: z.string().min(1, "Choose the last date to apply"),
});

// Reusable form used by both Add Opportunity and Edit Opportunity.
export default function OpportunityForm({ defaultValues, onSubmit, submitLabel, message }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const submit = (data) => {
    const skills = data.skills.split(",").map((s) => s.trim()).filter(Boolean);
    onSubmit({ ...data, skills });
  };

  return (
    <form className="card form" onSubmit={handleSubmit(submit)} noValidate>
      <label className="fld">Title
        <input {...register("title")} />
        {errors.title && <span className="err">{errors.title.message}</span>}
      </label>
      <label className="fld">Description
        <textarea rows="4" {...register("description")} />
        {errors.description && <span className="err">{errors.description.message}</span>}
      </label>
      <label className="fld">Required skills (separated by commas)
        <input placeholder="React, JavaScript, CSS" {...register("skills")} />
        {errors.skills && <span className="err">{errors.skills.message}</span>}
      </label>
      <label className="fld">Duration
        <input placeholder="3 months" {...register("duration")} />
        {errors.duration && <span className="err">{errors.duration.message}</span>}
      </label>
      <label className="fld">Apply by
        <input type="date" {...register("deadline")} />
        {errors.deadline && <span className="err">{errors.deadline.message}</span>}
      </label>
      <button className="btn">{submitLabel}</button>
      {message && <div className="ok-msg">{message}</div>}
    </form>
  );
}
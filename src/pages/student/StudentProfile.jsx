import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { mockStudent } from "../../data/mockOpportunities.js";

const schema = z.object({
  name: z.string().min(2, "Enter your name"),
  university: z.string().min(2, "Enter your university"),
  major: z.string().min(2, "Enter your major"),
  bio: z.string().max(300, "Maximum 300 characters").optional(),
  portfolio: z.string().url("Enter a valid link").or(z.literal("")).optional(),
});

export default function StudentProfile() {
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, formState: { errors } } =
    useForm({ resolver: zodResolver(schema), defaultValues: { ...mockStudent, bio: "", portfolio: "" } });

  const onSubmit = () => {
    // TODO: PUT /api/students/me/
    setSaved(true);
  };

  return (
    <>
      <h1>My Profile</h1>
      <form className="card form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <label className="fld">Full name<input {...register("name")} />{errors.name && <span className="err">{errors.name.message}</span>}</label>
        <label className="fld">University<input {...register("university")} />{errors.university && <span className="err">{errors.university.message}</span>}</label>
        <label className="fld">Major<input {...register("major")} />{errors.major && <span className="err">{errors.major.message}</span>}</label>
        <label className="fld">Short bio<textarea rows="4" {...register("bio")} />{errors.bio && <span className="err">{errors.bio.message}</span>}</label>
        <label className="fld">Portfolio or CV link<input placeholder="https://" {...register("portfolio")} />{errors.portfolio && <span className="err">{errors.portfolio.message}</span>}</label>
        <button className="btn">Save changes</button>
        {saved && <div className="ok-msg">Profile saved.</div>}
      </form>
    </>
  );
}

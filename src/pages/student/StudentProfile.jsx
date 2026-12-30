import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getProfile, updateProfile } from "../../api/students.js";
import PageState from "../../components/PageState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import useFetch from "../../hooks/useFetch.js";
import { applyFieldErrors } from "../../utils/apiError.js";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  university: z.string().trim().min(2, "Enter your university"),
  major: z.string().trim().min(2, "Enter your major"),
  bio: z.string().trim().max(300, "Maximum 300 characters"),
  portfolio: z.string().trim().regex(/^https?:\/\//i, "Enter a link that starts with https://").url("Enter a valid link").or(z.literal("")),
});

function ProfileForm({ profile }) {
  const { user, saveUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: profile });

  const onSubmit = async (data) => {
    setSaved(false);
    setFailure("");
    try {
      const updated = await updateProfile(data);
      saveUser({ ...user, name: updated.name });
      setSaved(true);
    } catch (error) {
      setFailure(applyFieldErrors(error, Object.keys(data), setError));
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} noValidate>
      <label className="fld">Full name<input {...register("name")} />{errors.name && <span className="err">{errors.name.message}</span>}</label>
      <label className="fld">University<input {...register("university")} />{errors.university && <span className="err">{errors.university.message}</span>}</label>
      <label className="fld">Major<input {...register("major")} />{errors.major && <span className="err">{errors.major.message}</span>}</label>
      <label className="fld">Short bio<textarea rows="4" {...register("bio")} />{errors.bio && <span className="err">{errors.bio.message}</span>}</label>
      <label className="fld">Portfolio or CV link<input placeholder="https://" {...register("portfolio")} />{errors.portfolio && <span className="err">{errors.portfolio.message}</span>}</label>
      <button className="btn" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save changes"}</button>
      {saved && <div className="ok-msg" role="status">Profile saved.</div>}
      {failure && <div className="err" role="alert">{failure}</div>}
    </form>
  );
}

export default function StudentProfile() {
  const { data, loading, error, reload } = useFetch(getProfile);
  return (
    <>
      <h1>My Profile</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && <ProfileForm profile={data} />}
    </>
  );
}

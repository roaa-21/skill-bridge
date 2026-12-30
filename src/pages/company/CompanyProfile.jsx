import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCompanyProfile, updateCompanyProfile } from "../../api/companies.js";
import PageState from "../../components/PageState.jsx";
import useFetch from "../../hooks/useFetch.js";
import { applyFieldErrors } from "../../utils/apiError.js";

// The limits match the Backend validation.
const schema = z.object({
  name: z.string().trim().min(2, "Enter the company name").max(160, "Maximum 160 characters"),
  description: z.string().trim().max(2000, "Maximum 2000 characters"),
  city: z.string().trim().max(100, "Maximum 100 characters"),
  website: z.string().trim().max(1000, "Maximum 1000 characters")
    .regex(/^https?:\/\//i, "Enter a link that starts with https://").url("Enter a valid link").or(z.literal("")),
});

function ProfileForm({ profile }) {
  const [saved, setSaved] = useState(false);
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: profile });

  const onSubmit = async (data) => {
    setSaved(false);
    setFailure("");
    try {
      await updateCompanyProfile(data);
      setSaved(true);
    } catch (error) {
      setFailure(applyFieldErrors(error, Object.keys(data), setError));
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit(onSubmit)} onChange={() => setSaved(false)} noValidate>
      <label className="fld">Company name<input {...register("name")} />{errors.name && <span className="err">{errors.name.message}</span>}</label>
      <label className="fld">Description<textarea rows="4" {...register("description")} />{errors.description && <span className="err">{errors.description.message}</span>}</label>
      <label className="fld">City<input {...register("city")} />{errors.city && <span className="err">{errors.city.message}</span>}</label>
      <label className="fld">Website<input placeholder="https://" {...register("website")} />{errors.website && <span className="err">{errors.website.message}</span>}</label>
      <button className="btn" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save changes"}</button>
      {saved && <div className="ok-msg" role="status">Profile saved.</div>}
      {failure && <div className="err" role="alert">{failure}</div>}
    </form>
  );
}

export default function CompanyProfile() {
  const { data, loading, error, reload } = useFetch(getCompanyProfile);
  return (
    <>
      <h1>Company Profile</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {data && <ProfileForm profile={data} />}
    </>
  );
}

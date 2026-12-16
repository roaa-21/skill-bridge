import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

const schema = z
  .object({
    role: z.enum(["student", "company"]),
    name: z.string().min(2, "Enter your name"),
    email: z.string().email("Enter a valid email"),
    organization: z.string().min(2, "This field is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: { role: "student" } });
  const role = watch("role");

  const onSubmit = async (data) => {
    // TODO: await api.post("/auth/register/", data) then log the user in
    login({ token: "mock-token", user: { name: data.name, role: data.role } });
    navigate(`/${data.role}`);
  };

  const Field = ({ label, name, type = "text", placeholder }) => (
    <label className="fld">{label}
      <input type={type} placeholder={placeholder} {...register(name)} />
      {errors[name] && <span className="err">{errors[name].message}</span>}
    </label>
  );

  return (
    <div className="login">
      <div className="login-side">
        <div className="logo light"><span className="mark white">S</span>Skill Bridge</div>
        <h1>Start your career journey today</h1>
      </div>
      <div className="login-form-wrap">
        <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <h2>Create your account</h2>
          <div className="seg">
            {["student", "company"].map((r) => (
              <button type="button" key={r} className={role === r ? "on" : ""} onClick={() => setValue("role", r)}>
                {r === "student" ? "Student" : "Company"}
              </button>
            ))}
          </div>
          <Field label="Full name" name="name" placeholder="Your full name" />
          <Field label="Email" name="email" type="email" placeholder="you@example.com" />
          <Field label={role === "student" ? "University" : "Company name"} name="organization" />
          <Field label="Password" name="password" type="password" placeholder="At least 6 characters" />
          <Field label="Confirm password" name="confirm" type="password" placeholder="Repeat your password" />
          <button className="btn full" disabled={isSubmitting}>Create account</button>
          <div className="muted center-t">Already have an account? <Link to="/login">Log in</Link></div>
        </form>
      </div>
    </div>
  );
}

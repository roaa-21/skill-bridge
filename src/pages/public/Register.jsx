import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { registerRequest } from "../../api/auth.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { applyFieldErrors } from "../../utils/apiError.js";

const schema = z
  .object({
    role: z.enum(["student", "company"]),
    name: z.string().trim().min(2, "Enter your name"),
    email: z.string().trim().email("Enter a valid email"),
    organization: z.string().trim().min(2, "This field is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Passwords do not match" });

// Must stay outside Register: a component created during render is a new one
// every time, so React would replace the input and lose the focus.
function Field({ label, type = "text", placeholder, error, registration }) {
  return (
    <label className="fld">{label}
      <input type={type} placeholder={placeholder} {...registration} />
      {error && <span className="err">{error.message}</span>}
    </label>
  );
}

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema), defaultValues: { role: "student" } });
  const role = watch("role");
  const field = (name) => ({ registration: register(name), error: errors[name] });

  const onSubmit = async ({ confirm: _confirm, ...data }) => {
    setFailure("");
    try {
      const session = await registerRequest(data);
      login(session);
      const from = session.user.role === "student" && location.state?.from;
      navigate(from || `/${session.user.role}`, { replace: true });
    } catch (error) {
      setFailure(applyFieldErrors(error, Object.keys(data), setError));
    }
  };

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
          <Field label="Full name" placeholder="Your full name" {...field("name")} />
          <Field label="Email" type="email" placeholder="you@example.com" {...field("email")} />
          <Field label={role === "student" ? "University" : "Company name"} {...field("organization")} />
          <Field label="Password" type="password" placeholder="At least 6 characters" {...field("password")} />
          <Field label="Confirm password" type="password" placeholder="Repeat your password" {...field("confirm")} />
          {failure && <div className="err" role="alert">{failure}</div>}
          <button className="btn full" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Create account"}</button>
          <div className="muted center-t">Already have an account? <Link to="/login" state={location.state}>Log in</Link></div>
        </form>
      </div>
    </div>
  );
}

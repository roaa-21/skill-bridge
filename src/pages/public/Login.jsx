import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { loginRequest } from "../../api/auth.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { errorMessage } from "../../utils/apiError.js";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const { login, expired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [failure, setFailure] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    setFailure("");
    try {
      const session = await loginRequest(data);
      login(session);
      // "Apply Now" sends visitors here; take them back to that opportunity.
      navigate(location.state?.from || `/${session.user.role}`, { replace: true });
    } catch (error) {
      setFailure(errorMessage(error));
    }
  };

  return (
    <div className="login">
      <div className="login-side">
        <div className="logo light"><span className="mark white">S</span>Skill Bridge</div>
        <h1>Connecting students with real career opportunities</h1>
      </div>
      <div className="login-form-wrap">
        <form className="login-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <h2>Welcome back</h2>
          {expired && <div className="muted" role="status">Your session has expired. Please log in again.</div>}
          <label className="fld">Email
            <input type="email" autoComplete="email" placeholder="you@university.edu" {...register("email")} />
            {errors.email && <span className="err">{errors.email.message}</span>}
          </label>
          <label className="fld">Password
            <input type="password" autoComplete="current-password" placeholder="Enter your password" {...register("password")} />
            {errors.password && <span className="err">{errors.password.message}</span>}
          </label>
          {failure && <div className="err" role="alert">{failure}</div>}
          <button className="btn full" disabled={isSubmitting}>{isSubmitting ? "Logging in…" : "Log in"}</button>
          <div className="muted center-t">Don't have an account? <Link to="/register" state={location.state}>Create one</Link></div>
        </form>
      </div>
    </div>
  );
}

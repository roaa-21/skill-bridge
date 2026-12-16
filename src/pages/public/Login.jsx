import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
// import api from "../../api/axios.js";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    // TODO: replace the mock with the real API call:
    // const res = await api.post("/auth/login/", data);
    // login(res.data);  // expects { token, user: { name, role } }
    // Temporary: the email decides the role so you can test every dashboard.
    // "company@..." -> company, "admin@..." -> admin, anything else -> student
    const role = data.email.startsWith("admin") ? "admin" : data.email.startsWith("company") ? "company" : "student";
    login({ token: "mock-token", user: { name: data.email.split("@")[0], role } });
    navigate(`/${role}`);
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
          <label className="fld">Email
            <input type="email" placeholder="you@university.edu" {...register("email")} />
            {errors.email && <span className="err">{errors.email.message}</span>}
          </label>
          <label className="fld">Password
            <input type="password" placeholder="Enter your password" {...register("password")} />
            {errors.password && <span className="err">{errors.password.message}</span>}
          </label>
          <button className="btn full" disabled={isSubmitting}>Log in</button>
          <div className="muted center-t">Don't have an account? <Link to="/register">Create one</Link></div>
        </form>
      </div>
    </div>
  );
}

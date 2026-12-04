import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/services/api";
import { SignIn } from "@medi-care/auth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async ({ email, password }: { email: string; password: string }) => {
    const res = await api.post<{ access_token: string }>("/auth/login", { email, password });
    const userRes = await api.get<any>("/auth/me", { headers: { Authorization: `Bearer ${res.access_token}` } });
    localStorage.setItem("medicare_token", res.access_token);
    localStorage.setItem("medicare_user", JSON.stringify(userRes));
    login(res.access_token, userRes);
    navigate("/");
  };

  return <SignIn onSubmit={handleSubmit} />;
}

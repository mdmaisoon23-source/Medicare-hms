import { useAuth as useMediCareAuth } from "@medi-care/auth";
import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";

export function useAuth() {
  return useContext(AuthContext);
}

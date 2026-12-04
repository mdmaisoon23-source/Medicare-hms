import { AccessDenied as SharedAccessDenied } from "@medi-care/auth";

export default function AccessDenied() {
  return <SharedAccessDenied onBack={() => window.history.back()} />;
}

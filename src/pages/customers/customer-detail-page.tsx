import { Navigate, useParams } from "react-router-dom";

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <Navigate to="/customers" replace />;
  }

  return <Navigate to={`/customers/edit/${id}`} replace />;
}

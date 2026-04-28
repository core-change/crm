import { useParams } from "react-router-dom";
import { CustomerEditor } from "@/modules/customers/customer-editor";

export function CustomerEditPage() {
  const { id } = useParams<{ id: string }>();

  return <CustomerEditor mode="edit" customerId={id} />;
}

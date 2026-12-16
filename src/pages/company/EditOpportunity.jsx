import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import OpportunityForm from "../../components/OpportunityForm.jsx";
import { mockOpportunities } from "../../data/mockOpportunities.js";

// Mock deadlines look like "30 Jan". The real API will return YYYY-MM-DD.
function toInputDate(text) {
  const d = new Date(`${text} 2027`);
  if (isNaN(d)) return "";
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function EditOpportunity() {
  const { id } = useParams();
  const [message, setMessage] = useState("");
  const item = mockOpportunities.find((o) => String(o.id) === id);

  if (!item) {
    return (
      <>
        <h1>Opportunity not found</h1>
        <Link to="/company/opportunities">Back to My Opportunities</Link>
      </>
    );
  }

  const onSubmit = (data) => {
    // TODO: await api.put(`/opportunities/${id}/`, data)
    console.log("updated opportunity", id, data);
    setMessage("Changes saved.");
  };

  return (
    <>
      <h1>Edit Opportunity</h1>
      <OpportunityForm
        defaultValues={{
          title: item.title,
          description: item.description,
          skills: item.skills.join(", "),
          duration: item.duration,
          deadline: toInputDate(item.deadline),
        }}
        onSubmit={onSubmit}
        submitLabel="Save changes"
        message={message}
      />
    </>
  );
}
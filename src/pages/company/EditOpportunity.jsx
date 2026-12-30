import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getOpportunity, updateOpportunity } from "../../api/opportunities.js";
import OpportunityForm from "../../components/OpportunityForm.jsx";
import PageState from "../../components/PageState.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function EditOpportunity() {
  const { id } = useParams();
  const [message, setMessage] = useState("");
  const { data: item, loading, error, reload } = useFetch(() => getOpportunity(id), id);

  const onSubmit = async (data) => {
    setMessage("");
    await updateOpportunity(id, data);
    setMessage("Changes saved.");
  };

  return (
    <>
      <h1>Edit Opportunity</h1>
      <PageState loading={loading} error={error} onRetry={reload} />
      {error && <Link to="/company/opportunities">Back to My Opportunities</Link>}
      {item && (
        <OpportunityForm
          key={item.id}
          defaultValues={{
            title: item.title,
            description: item.description,
            city: item.city,
            major: item.major,
            skills: item.skills.join(", "),
            requirements: item.requirements.join("\n"),
            duration: item.duration,
            deadline: item.deadline,
          }}
          onSubmit={onSubmit}
          submitLabel="Save changes"
          message={message}
        />
      )}
    </>
  );
}

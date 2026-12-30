import { useState } from "react";
import { createOpportunity } from "../../api/opportunities.js";
import OpportunityForm from "../../components/OpportunityForm.jsx";

const EMPTY = {
  title: "", description: "", city: "", major: "", skills: "", requirements: "", duration: "", deadline: "",
};

export default function AddOpportunity() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");

  const onSubmit = async (data) => {
    setMessage("");
    await createOpportunity(data);
    setMessage("Opportunity published.");
    setCount(count + 1); // remounts the form so it is empty again
  };

  return (
    <>
      <h1>Add Opportunity</h1>
      <OpportunityForm
        key={count}
        defaultValues={EMPTY}
        onSubmit={onSubmit}
        submitLabel="Publish opportunity"
        message={message}
      />
    </>
  );
}

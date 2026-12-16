import { useState } from "react";
import OpportunityForm from "../../components/OpportunityForm.jsx";

export default function AddOpportunity() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");

  const onSubmit = (data) => {
    // TODO: await api.post("/opportunities/", data)
    console.log("new opportunity", data);
    setMessage("Opportunity published.");
    setCount(count + 1); // remounts the form so it is empty again
  };

  return (
    <>
      <h1>Add Opportunity</h1>
      <OpportunityForm
        key={count}
        defaultValues={{ title: "", description: "", skills: "", duration: "", deadline: "" }}
        onSubmit={onSubmit}
        submitLabel="Publish opportunity"
        message={message}
      />
    </>
  );
}
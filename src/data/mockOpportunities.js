// Temporary data until the Backend API is ready (GET /api/opportunities/)
export const mockStudent = {
  name: "Student One",
  university: "Sample University",
  major: "Computer Science",
  skills: ["HTML", "CSS", "JavaScript", "React", "Git"],
};

export const mockOpportunities = [
  { id: 1, title: "Frontend Developer Intern", company: "Sample Company A", city: "Ramallah", skills: ["HTML", "CSS", "JavaScript", "React", "Node.js"], duration: "3 months", deadline: "30 Jan", major: "Computer Science",
    description: "Work with the product team to build user interfaces with React and turn designs into responsive pages.",
    requirements: ["Computer Science or related major", "Good knowledge of HTML, CSS, and JavaScript", "Experience with React is a plus"] },
  { id: 2, title: "Backend Developer Intern", company: "Sample Company B", city: "Nablus", skills: ["JavaScript", "Node.js", "Express", "SQL"], duration: "4 months", deadline: "5 Feb", major: "Computer Science",
    description: "Build and test REST APIs and work with relational databases.",
    requirements: ["Basic knowledge of Node.js", "Understanding of SQL", "Willingness to learn"] },
  { id: 3, title: "Data Analyst Intern", company: "Sample Company C", city: "Hebron", skills: ["SQL", "Excel", "Python"], duration: "3 months", deadline: "12 Feb", major: "Information Systems",
    description: "Clean data, build reports, and help the team make decisions from data.",
    requirements: ["Basic SQL", "Comfortable with spreadsheets", "Interest in data"] },
  { id: 4, title: "UI/UX Design Intern", company: "Sample Company D", city: "Ramallah", skills: ["Figma", "HTML", "CSS"], duration: "2 months", deadline: "20 Feb", major: "Design",
    description: "Design screens and prototypes and test them with real users.",
    requirements: ["Portfolio or sample work", "Knowledge of Figma", "Attention to detail"] },
  { id: 5, title: "Full-Stack Intern", company: "Sample Company E", city: "Nablus", skills: ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL"], duration: "4 months", deadline: "1 Mar", major: "Computer Science",
    description: "Work on both the frontend and backend of a web platform.",
    requirements: ["Solid JavaScript", "Basic backend knowledge", "Team player"] },
];

export const mockApplications = [
  { id: 1, title: "UI/UX Design Intern", company: "Sample Company D", date: "2 Dec", status: "accepted" },
  { id: 2, title: "Frontend Developer Intern", company: "Sample Company A", date: "5 Dec", status: "pending" },
  { id: 3, title: "Data Analyst Intern", company: "Sample Company C", date: "8 Dec", status: "rejected" },
];

export const mockApplicants = [
  { id: 1, name: "Student One", opportunity: "Frontend Developer Intern", match: 80, status: "pending" },
  { id: 2, name: "Student Two", opportunity: "Frontend Developer Intern", match: 60, status: "pending" },
  { id: 3, name: "Student Three", opportunity: "Backend Developer Intern", match: 75, status: "accepted" },
  { id: 4, name: "Student Four", opportunity: "Backend Developer Intern", match: 25, status: "rejected" },
];

export const mockNotifications = [
  "Your application for UI/UX Design Intern was accepted.",
  "Your application for Data Analyst Intern was rejected.",
  "New opportunities match your skills.",
];
